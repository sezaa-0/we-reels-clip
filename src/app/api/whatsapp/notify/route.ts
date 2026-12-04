import { NextResponse } from "next/server";

import {
  getWhatsAppProviderStatus,
  sendClipRejectedAlert,
  sendNewCampaignAlertToCreators,
  sendPageApprovedAlert,
  sendPageRejectedAlert,
  sendPayoutProcessedAlert,
  type WhatsAppSendResult,
} from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NotifyBody =
  | {
      type: "page_approved";
      phoneNumber: string;
      handle: string;
    }
  | {
      type: "page_rejected";
      phoneNumber: string;
      handle: string;
      reason?: string;
    }
  | {
      type: "payout_processed";
      phoneNumber: string;
      amountNet: number;
      bankName: string;
      refCode: string;
    }
  | {
      type: "payout_processed_batch";
      items: Array<{
        phoneNumber: string;
        amountNet: number;
        bankName: string;
        refCode: string;
      }>;
    }
  | {
      type: "new_campaign";
      phoneNumber: string;
      songTitle: string;
      cpmRate: number;
    }
  | {
      type: "new_campaign_broadcast";
      songTitle: string;
      cpmRate: number;
      phoneNumbers: string[];
    }
  | {
      type: "clip_rejected";
      phoneNumber: string;
      songTitle: string;
      reason: string;
    };

export async function GET() {
  const status = getWhatsAppProviderStatus();
  return NextResponse.json({
    ok: true,
    ...status,
  });
}

export async function POST(request: Request) {
  let body: NotifyBody;
  try {
    body = (await request.json()) as NotifyBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  try {
    if (body.type === "page_approved") {
      const result = await sendPageApprovedAlert(body.phoneNumber, body.handle);
      return NextResponse.json({ ok: result.ok, result });
    }

    if (body.type === "page_rejected") {
      const result = await sendPageRejectedAlert(
        body.phoneNumber,
        body.handle,
        body.reason || "Bio screenshot did not clearly show the verification code.",
      );
      return NextResponse.json({ ok: result.ok, result });
    }

    if (body.type === "payout_processed") {
      const result = await sendPayoutProcessedAlert(
        body.phoneNumber,
        body.amountNet,
        body.bankName,
        body.refCode,
      );
      return NextResponse.json({ ok: result.ok, result });
    }

    if (body.type === "payout_processed_batch") {
      const results: WhatsAppSendResult[] = [];
      for (const item of body.items) {
        results.push(
          await sendPayoutProcessedAlert(
            item.phoneNumber,
            item.amountNet,
            item.bankName,
            item.refCode,
          ),
        );
      }
      return NextResponse.json({
        ok: results.every((r) => r.ok),
        results,
        sent: results.length,
      });
    }

    if (body.type === "new_campaign") {
      const result = await sendNewCampaignAlertToCreators(
        body.phoneNumber,
        body.songTitle,
        body.cpmRate,
      );
      return NextResponse.json({ ok: result.ok, result });
    }

    if (body.type === "new_campaign_broadcast") {
      const results: WhatsAppSendResult[] = [];
      for (const phoneNumber of body.phoneNumbers) {
        results.push(
          await sendNewCampaignAlertToCreators(
            phoneNumber,
            body.songTitle,
            body.cpmRate,
          ),
        );
      }
      return NextResponse.json({
        ok: results.every((r) => r.ok),
        results,
        sent: results.length,
      });
    }

    if (body.type === "clip_rejected") {
      const result = await sendClipRejectedAlert(
        body.phoneNumber,
        body.songTitle,
        body.reason,
      );
      return NextResponse.json({ ok: result.ok, result });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported notification type" },
      { status: 400 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Notify failed",
      },
      { status: 500 },
    );
  }
}
