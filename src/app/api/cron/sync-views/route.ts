import { NextResponse } from "next/server";

import { createServiceClient } from "@/lib/supabase/admin";
import type { CampaignRow, SubmissionRow } from "@/lib/supabase/types";
import {
  calcEarningsBreakdown,
  calcGrossEarnings,
  fetchUpdatedViewCount,
} from "@/lib/views/fetch-views";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

type SubmissionWithCampaign = SubmissionRow & {
  campaigns: CampaignRow | CampaignRow[] | null;
};

type UpdatedSubmission = {
  id: string;
  video_url: string;
  platform: string;
  previous_views: number;
  verified_views: number;
  new_views: number;
  cpm_rate: number;
  gross_earnings: number;
  platform_fee: number;
  net_payout: number;
  source: string;
  campaign_id: string;
  remaining_budget: number;
};

function unwrapCampaign(
  value: CampaignRow | CampaignRow[] | null | undefined,
): CampaignRow | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function authorizeCron(request: Request) {
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("CRON_SECRET");
  const header = request.headers.get("authorization");
  const bearer =
    header?.toLowerCase().startsWith("bearer ")
      ? header.slice(7).trim()
      : null;
  const provided = querySecret || bearer;
  const expected = process.env.CRON_SECRET;

  if (!expected || !provided || provided !== expected) {
    return false;
  }
  return true;
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export async function GET(request: Request) {
  if (!authorizeCron(request)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  let supabase;
  try {
    supabase = createServiceClient();
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to initialize Supabase service client",
      },
      { status: 500 },
    );
  }

  const { data, error } = await supabase
    .from("submissions")
    .select(
      `
      id,
      creator_id,
      campaign_id,
      page_id,
      video_url,
      verified_views,
      status,
      created_at,
      campaigns!inner (
        id,
        song_id,
        package_type,
        cpm_rate,
        total_budget,
        remaining_budget,
        is_active,
        created_at
      )
    `,
    )
    .in("status", ["pending", "approved"])
    .eq("campaigns.is_active", true);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 },
    );
  }

  const submissionRows = (data ?? []) as SubmissionWithCampaign[];
  const clipStatusByKey = new Map<string, string>();

  if (submissionRows.length > 0) {
    const campaignIds = [...new Set(submissionRows.map((row) => row.campaign_id))];
    const { data: clipRows } = await supabase
      .from("submitted_clips")
      .select("campaign_id, video_url, status")
      .in("campaign_id", campaignIds);

    for (const clip of clipRows ?? []) {
      clipStatusByKey.set(
        `${clip.campaign_id}::${clip.video_url}`,
        clip.status,
      );
    }
  }

  const rows = submissionRows.filter((row) => {
    const clipStatus = clipStatusByKey.get(`${row.campaign_id}::${row.video_url}`);
    if (clipStatus === "rejected") return false;
    return true;
  });
  const updatedSubmissions: UpdatedSubmission[] = [];
  const skipped: Array<{ id: string; reason: string }> = [];
  let totalNewViews = 0;

  /** In-memory remaining budget so multi-clip campaigns stay consistent. */
  const remainingByCampaign = new Map<string, number>();

  for (const row of rows) {
    const campaign = unwrapCampaign(row.campaigns);
    if (!campaign || !campaign.is_active) {
      skipped.push({ id: row.id, reason: "Campaign inactive or missing" });
      continue;
    }

    if (!remainingByCampaign.has(campaign.id)) {
      remainingByCampaign.set(campaign.id, Number(campaign.remaining_budget));
    }

    const previousViews = Number(row.verified_views ?? 0);
    const cpmRate = Number(campaign.cpm_rate);
    const viewResult = await fetchUpdatedViewCount(row.video_url);

    if (viewResult.views === null) {
      skipped.push({
        id: row.id,
        reason: viewResult.error ?? "View fetch failed",
      });
      continue;
    }

    // Views are monotonic for payout safety — never decrease verified count.
    const verifiedViews = Math.max(previousViews, Math.floor(viewResult.views));
    const newViews = verifiedViews - previousViews;

    const previousGross = calcGrossEarnings(previousViews, cpmRate);
    const nextGross = calcGrossEarnings(verifiedViews, cpmRate);
    let deltaGross = roundMoney(Math.max(0, nextGross - previousGross));

    let remaining = remainingByCampaign.get(campaign.id) ?? 0;
    if (deltaGross > remaining) {
      // Cap billable views to remaining campaign budget.
      const affordableViews = Math.floor((remaining / cpmRate) * 1000);
      const cappedViews = previousViews + Math.max(0, affordableViews);
      const cappedGross = calcGrossEarnings(cappedViews, cpmRate);
      deltaGross = roundMoney(Math.max(0, cappedGross - previousGross));
      remaining = roundMoney(Math.max(0, remaining - deltaGross));
      remainingByCampaign.set(campaign.id, remaining);

      const earnings = calcEarningsBreakdown(cappedViews, cpmRate);

      const { error: submissionError } = await supabase
        .from("submissions")
        .update({
          verified_views: cappedViews,
          status: row.status === "pending" ? "approved" : row.status,
        })
        .eq("id", row.id);

      if (submissionError) {
        skipped.push({ id: row.id, reason: submissionError.message });
        continue;
      }

      const { error: campaignError } = await supabase
        .from("campaigns")
        .update({
          remaining_budget: remaining,
          is_active: remaining > 0,
        })
        .eq("id", campaign.id);

      if (campaignError) {
        skipped.push({ id: row.id, reason: campaignError.message });
        continue;
      }

      totalNewViews += Math.max(0, cappedViews - previousViews);
      updatedSubmissions.push({
        id: row.id,
        video_url: row.video_url,
        platform: viewResult.platform,
        previous_views: previousViews,
        verified_views: cappedViews,
        new_views: Math.max(0, cappedViews - previousViews),
        cpm_rate: cpmRate,
        gross_earnings: earnings.gross_earnings,
        platform_fee: earnings.platform_fee,
        net_payout: earnings.net_payout,
        source: viewResult.source,
        campaign_id: campaign.id,
        remaining_budget: remaining,
      });
      continue;
    }

    remaining = roundMoney(Math.max(0, remaining - deltaGross));
    remainingByCampaign.set(campaign.id, remaining);

    const earnings = calcEarningsBreakdown(verifiedViews, cpmRate);

    const { error: submissionError } = await supabase
      .from("submissions")
      .update({
        verified_views: verifiedViews,
        status: row.status === "pending" ? "approved" : row.status,
      })
      .eq("id", row.id);

    if (submissionError) {
      skipped.push({ id: row.id, reason: submissionError.message });
      continue;
    }

    const { error: campaignError } = await supabase
      .from("campaigns")
      .update({
        remaining_budget: remaining,
        ...(remaining <= 0 ? { is_active: false } : {}),
      })
      .eq("id", campaign.id);

    if (campaignError) {
      skipped.push({ id: row.id, reason: campaignError.message });
      continue;
    }

    totalNewViews += newViews;
    updatedSubmissions.push({
      id: row.id,
      video_url: row.video_url,
      platform: viewResult.platform,
      previous_views: previousViews,
      verified_views: verifiedViews,
      new_views: newViews,
      cpm_rate: cpmRate,
      gross_earnings: earnings.gross_earnings,
      platform_fee: earnings.platform_fee,
      net_payout: earnings.net_payout,
      source: viewResult.source,
      campaign_id: campaign.id,
      remaining_budget: remaining,
    });
  }

  return NextResponse.json({
    ok: true,
    processed_count: updatedSubmissions.length,
    skipped_count: skipped.length,
    total_new_views: totalNewViews,
    updated_submissions: updatedSubmissions,
    skipped,
    ran_at: new Date().toISOString(),
  });
}
