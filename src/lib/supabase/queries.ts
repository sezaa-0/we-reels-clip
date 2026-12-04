import { createClient } from "@/lib/supabase/client";
import {
  getClientAuthSession,
  isDevAuthBypassEnabled,
} from "@/lib/supabase/auth-session";
import type {
  CampaignWithSong,
  ClipRejectionReason,
  CampaignPlatformHandles,
  CampaignTargetPlatform,
  DbPagePlatform,
  DbPackageType,
  FeaturedArtistRow,
  NetworkStatRow,
  PageRow,
  PaymentSlipRow,
  PendingPaymentSlipView,
  PayoutRow,
  ProfileRow,
  SongRow,
  SubmissionRow,
  SubmittedClipRow,
} from "@/lib/supabase/types";
import {
  buildPageUrl,
  campaignHasBankSlip,
  netPayoutAmount,
  packageCpm,
  pageHasProof,
  platformFeeAmount,
  sortSubmittedClips,
} from "@/lib/supabase/types";

function supabaseErrorMessage(error: { message?: string } | null): string {
  return error?.message ?? "";
}

function isMissingTableError(
  error: { message?: string; code?: string } | null,
  table: string,
): boolean {
  if (!error) return false;
  const msg = supabaseErrorMessage(error).toLowerCase();
  const tableLower = table.toLowerCase();
  return (
    (msg.includes("does not exist") ||
      msg.includes("schema cache") ||
      msg.includes("could not find")) &&
    msg.includes(tableLower)
  );
}

export async function getAuthedUserId() {
  if (isDevAuthBypassEnabled()) {
    return { userId: null as string | null, error: null };
  }

  const session = await getClientAuthSession();
  if (!session?.user) {
    return { userId: null as string | null, error: null };
  }

  return { userId: session.user.id, error: null };
}

export async function fetchMyProfile() {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: null as ProfileRow | null, error: authError };

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  return { data: (data as ProfileRow | null) ?? null, error };
}

export async function updateArtistSocialProfiles(input: {
  tiktokHandle?: string | null;
  instagramHandle?: string | null;
  facebookUrl?: string | null;
}) {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: null as ProfileRow | null, error: authError };

  const patch: Record<string, string | null> = {};
  if (input.tiktokHandle !== undefined) {
    patch.tiktok_handle = input.tiktokHandle?.trim() || null;
  }
  if (input.instagramHandle !== undefined) {
    patch.instagram_handle = input.instagramHandle?.trim() || null;
  }
  if (input.facebookUrl !== undefined) {
    patch.facebook_url = input.facebookUrl?.trim() || null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select("*")
    .single();

  return { data: data as ProfileRow | null, error };
}

export async function fetchMyPages() {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: [] as PageRow[], error: authError };

  const { data, error } = await supabase
    .from("pages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return { data: (data ?? []) as PageRow[], error };
}

export async function insertPage(input: {
  platform: DbPagePlatform;
  handle: string;
  bioCode: string;
  proofUrl?: string | null;
}) {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: null as PageRow | null, error: authError };

  const handle = input.handle.replace(/^@+/, "").trim();
  const row: Record<string, unknown> = {
    user_id: userId,
    platform: input.platform,
    page_handle: handle,
    page_url: buildPageUrl(input.platform, handle),
    bio_verification_code: input.bioCode,
    is_verified: false,
  };
  // Only send proof_url when provided so inserts work before/after the column exists.
  if (input.proofUrl !== undefined) {
    row.proof_url = input.proofUrl ?? null;
  }

  const { data, error } = await supabase
    .from("pages")
    .insert(row)
    .select("*")
    .single();

  return { data: data as PageRow | null, error };
}

export async function submitPageProof(pageId: string, proofUrl: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("pages")
    .update({ proof_url: proofUrl })
    .eq("id", pageId)
    .select("*")
    .single();

  if (error?.message?.toLowerCase().includes("proof_url")) {
    return {
      data: null as PageRow | null,
      error: new Error(
        "pages.proof_url is missing. Run migration supabase/migrations/20260727_pages_proof_url.sql in Supabase.",
      ),
    };
  }

  return { data: data as PageRow | null, error };
}

export async function uploadPageProof(file: File, userId: string, pageId: string) {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${pageId}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("page-proofs")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) {
    // Fallback: data URL stored inline when storage bucket is not configured yet.
    const dataUrl = await fileToDataUrl(file);
    return { proofUrl: dataUrl, error: null as Error | null, usedFallback: true };
  }

  const { data } = supabase.storage.from("page-proofs").getPublicUrl(path);
  return { proofUrl: data.publicUrl, error: null as Error | null, usedFallback: false };
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export async function fetchActiveCampaignsWithSongs() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select("*, songs(*)")
    .eq("is_active", true)
    .gt("remaining_budget", 0)
    .order("created_at", { ascending: false });

  return { data: (data ?? []) as CampaignWithSong[], error };
}

export async function fetchMySubmissions() {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: [] as SubmittedClipRow[], error: authError };

  const { data, error } = await supabase
    .from("submitted_clips")
    .select("*")
    .eq("creator_id", userId);

  if (error) {
    return { data: [] as SubmittedClipRow[], error };
  }

  const sorted = sortSubmittedClips((data ?? []) as SubmittedClipRow[], false);
  return { data: sorted, error: null };
}

export async function insertClipSubmission(input: {
  campaignId: string;
  pageId: string;
  clipUrl: string;
}) {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) {
    return { data: null as SubmittedClipRow | null, error: authError };
  }

  const clipUrl = input.clipUrl.trim();
  if (!isValidReelUrl(clipUrl)) {
    return {
      data: null,
      error: new Error("Enter a valid TikTok or Instagram Reel URL."),
    };
  }

  const { data: page, error: pageError } = await supabase
    .from("pages")
    .select("id, is_verified, user_id")
    .eq("id", input.pageId)
    .maybeSingle();

  if (pageError) return { data: null, error: pageError };
  if (!page || page.user_id !== userId) {
    return { data: null, error: new Error("Page not found for this account.") };
  }
  if (!page.is_verified) {
    return {
      data: null,
      error: new Error("Clip submission requires a verified page."),
    };
  }

  const { data, error } = await supabase
    .from("submitted_clips")
    .insert({
      creator_id: userId,
      campaign_id: input.campaignId,
      page_id: input.pageId,
      video_url: clipUrl,
      verified_views: 0,
      status: "pending_approval",
    })
    .select("*")
    .single();

  if (!error && data) {
    void supabase.from("submissions").insert({
      creator_id: userId,
      campaign_id: input.campaignId,
      page_id: input.pageId,
      video_url: clipUrl,
      verified_views: 0,
      status: "pending",
    });
  }

  return { data: data as SubmittedClipRow | null, error };
}

function isValidReelUrl(value: string) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    return (
      host.includes("tiktok.com") ||
      host.includes("instagram.com") ||
      host.includes("instagr.am")
    );
  } catch {
    return false;
  }
}

export async function fetchArtistSongs() {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: [] as SongRow[], error: authError };

  const { data, error } = await supabase
    .from("songs")
    .select("*")
    .eq("artist_id", userId)
    .order("created_at", { ascending: false });

  return { data: (data ?? []) as SongRow[], error };
}

export async function fetchArtistCampaignsWithStats() {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) {
    return {
      data: [] as Array<
        CampaignWithSong & { submission_count: number; verified_views: number }
      >,
      error: authError,
    };
  }

  const { data: songs, error: songsError } = await supabase
    .from("songs")
    .select("id")
    .eq("artist_id", userId);

  if (songsError) {
    return { data: [], error: songsError };
  }

  const songIds = (songs ?? []).map((s) => s.id);
  if (songIds.length === 0) return { data: [], error: null };

  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select("*, songs(*)")
    .in("song_id", songIds)
    .order("created_at", { ascending: false });

  if (error) return { data: [], error };

  const campaignIds = (campaigns ?? []).map((c) => c.id);
  const { data: submissions } = await supabase
    .from("submissions")
    .select("campaign_id, verified_views")
    .in("campaign_id", campaignIds.length ? campaignIds : ["00000000-0000-0000-0000-000000000000"]);

  const counts = new Map<string, { count: number; views: number }>();
  for (const row of submissions ?? []) {
    const prev = counts.get(row.campaign_id) ?? { count: 0, views: 0 };
    counts.set(row.campaign_id, {
      count: prev.count + 1,
      views: prev.views + Number(row.verified_views ?? 0),
    });
  }

  const enriched = ((campaigns ?? []) as CampaignWithSong[]).map((campaign) => {
    const stats = counts.get(campaign.id) ?? { count: 0, views: 0 };
    return {
      ...campaign,
      submission_count: stats.count,
      verified_views: stats.views,
    };
  });

  return { data: enriched, error: null };
}

export async function launchSongAndCampaign(input: {
  title: string;
  trackLink: string;
  genre?: string;
  packageType: DbPackageType;
  budgetLkr: number;
  paymentReference: string;
  bankSlipUrl: string;
  mandatoryHashtags?: string[];
  artistMentionHandle?: string | null;
  contentGuidelines?: string | null;
  targetPlatforms?: CampaignTargetPlatform[];
  platformHandles?: CampaignPlatformHandles;
}) {
  const supabase = createClient();
  const { userId, error: authError } = await getAuthedUserId();
  if (!userId) return { data: null, error: authError };

  const cpm = packageCpm(input.packageType);
  const reference = input.paymentReference.trim();
  const slipUrl = input.bankSlipUrl.trim();

  if (!reference || !slipUrl) {
    return {
      data: null,
      error: new Error("Bank slip and payment reference are required."),
    };
  }

  const { data: song, error: songError } = await supabase
    .from("songs")
    .insert({
      artist_id: userId,
      title: input.title.trim(),
      genre: input.genre?.trim() || "General",
      snippet_audio_url: input.trackLink.trim(),
    })
    .select("*")
    .single();

  if (songError || !song) {
    return { data: null, error: songError ?? new Error("Failed to create song.") };
  }

  const submittedAt = new Date().toISOString();
  const targetPlatforms =
    input.targetPlatforms && input.targetPlatforms.length > 0
      ? input.targetPlatforms
      : (["tiktok", "instagram"] as CampaignTargetPlatform[]);
  const platformHandles = input.platformHandles ?? {};

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .insert({
      song_id: song.id,
      package_type: input.packageType,
      cpm_rate: cpm,
      total_budget: input.budgetLkr,
      remaining_budget: input.budgetLkr,
      is_active: false,
      payment_status: "pending_review",
      bank_slip_url: slipUrl,
      payment_reference: reference,
      payment_submitted_at: submittedAt,
      mandatory_hashtags: input.mandatoryHashtags ?? ["#we_reels"],
      artist_mention_handle: input.artistMentionHandle ?? null,
      content_guidelines: input.contentGuidelines?.trim() || null,
      target_platforms: targetPlatforms,
      platform_handles: platformHandles,
    })
    .select("*, songs(*)")
    .single();

  if (campaignError || !campaign) {
    await supabase.from("songs").delete().eq("id", song.id);
    return {
      data: null,
      error: campaignError ?? new Error("Failed to create campaign."),
    };
  }

  const { error: slipError } = await supabase.from("payment_slips").insert({
    campaign_id: campaign.id,
    artist_id: userId,
    slip_url: slipUrl,
    reference_number: reference,
    amount: input.budgetLkr,
    status: "pending",
  });

  if (slipError && !isMissingTableError(slipError, "payment_slips")) {
    console.warn("[payment_slips.insert]", slipError.message);
  }

  void supabase
    .from("profiles")
    .update({
      tiktok_handle: platformHandles.tiktok?.replace(/^@+/, "") || null,
      instagram_handle: platformHandles.instagram?.replace(/^@+/, "") || null,
      facebook_url: platformHandles.facebook || null,
    })
    .eq("id", userId);

  return {
    data: { song: song as SongRow, campaign: campaign as CampaignWithSong },
    error: null,
  };
}

export async function uploadBankSlip(file: File, userId: string) {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/slip-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("bank-slips")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () =>
        reject(reader.error ?? new Error("Failed to read slip file"));
      reader.readAsDataURL(file);
    });
    return { slipUrl: dataUrl, error: null as Error | null, usedFallback: true };
  }

  const { data } = supabase.storage.from("bank-slips").getPublicUrl(path);
  return { slipUrl: data.publicUrl, error: null as Error | null, usedFallback: false };
}

async function enrichPaymentSlipRows(
  slips: PaymentSlipRow[],
): Promise<PendingPaymentSlipView[]> {
  const supabase = createClient();
  const campaignIds = [...new Set(slips.map((slip) => slip.campaign_id))];
  const artistIds = [...new Set(slips.map((slip) => slip.artist_id))];

  const [campaignsRes, profilesRes] = await Promise.all([
    supabase.from("campaigns").select("id, song_id").in("id", campaignIds),
    supabase.from("profiles").select("id, full_name").in("id", artistIds),
  ]);

  const songIds = [
    ...new Set(
      (campaignsRes.data ?? [])
        .map((campaign) => campaign.song_id as string)
        .filter(Boolean),
    ),
  ];

  const songsRes =
    songIds.length > 0
      ? await supabase.from("songs").select("id, title").in("id", songIds)
      : { data: [] as Array<{ id: string; title: string }>, error: null };

  const songById = new Map((songsRes.data ?? []).map((song) => [song.id, song]));
  const campaignById = new Map(
    (campaignsRes.data ?? []).map((campaign) => [campaign.id, campaign]),
  );
  const profileById = new Map(
    (profilesRes.data ?? []).map((profile) => [profile.id, profile]),
  );

  return slips.map((slip) => {
    const campaign = campaignById.get(slip.campaign_id);
    const song = campaign ? songById.get(campaign.song_id as string) : undefined;
    const profile = profileById.get(slip.artist_id);

    return {
      id: slip.id,
      campaign_id: slip.campaign_id,
      artist_id: slip.artist_id,
      slip_url: slip.slip_url,
      reference_number: slip.reference_number,
      amount: Number(slip.amount),
      status: slip.status,
      created_at: slip.created_at,
      artist_name: profile?.full_name ?? "Unknown artist",
      song_title: song?.title ?? "Untitled campaign",
      source: "payment_slips",
    };
  });
}

async function fetchPendingPaymentSlipsFromCampaigns() {
  const supabase = createClient();
  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select(
      "id, song_id, total_budget, bank_slip_url, payment_reference, payment_status, payment_submitted_at, created_at",
    )
    .eq("payment_status", "pending_review");

  if (error) {
    return { data: [] as PendingPaymentSlipView[], error };
  }

  const pending = (campaigns ?? []).filter(campaignHasBankSlip);
  if (pending.length === 0) {
    return { data: [] as PendingPaymentSlipView[], error: null };
  }

  const songIds = [...new Set(pending.map((campaign) => campaign.song_id as string))];
  const { data: songs, error: songsError } = await supabase
    .from("songs")
    .select("id, title, artist_id")
    .in("id", songIds);

  if (songsError) {
    return { data: [] as PendingPaymentSlipView[], error: songsError };
  }

  const songById = new Map((songs ?? []).map((song) => [song.id, song]));
  const artistIds = [
    ...new Set((songs ?? []).map((song) => song.artist_id as string).filter(Boolean)),
  ];

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", artistIds);

  if (profilesError) {
    return { data: [] as PendingPaymentSlipView[], error: profilesError };
  }

  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  const views: PendingPaymentSlipView[] = pending.map((campaign) => {
    const song = songById.get(campaign.song_id as string);
    const profile = song ? profileById.get(song.artist_id as string) : undefined;
    const submittedAt =
      (campaign.payment_submitted_at as string | null) ??
      (campaign.created_at as string) ??
      new Date().toISOString();

    return {
      id: campaign.id as string,
      campaign_id: campaign.id as string,
      artist_id: (song?.artist_id as string) ?? "",
      slip_url: campaign.bank_slip_url as string,
      reference_number: (campaign.payment_reference as string) ?? "",
      amount: Number(campaign.total_budget),
      status: "pending",
      created_at: submittedAt,
      artist_name: profile?.full_name ?? "Unknown artist",
      song_title: song?.title ?? "Untitled campaign",
      source: "campaigns",
    };
  });

  views.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return { data: views, error: null };
}

export async function fetchPendingPaymentSlips() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("payment_slips")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (!error && data) {
    const enriched = await enrichPaymentSlipRows(data as PaymentSlipRow[]);
    return { data: enriched, error: null };
  }

  if (isMissingTableError(error, "payment_slips")) {
    return fetchPendingPaymentSlipsFromCampaigns();
  }

  return { data: [] as PendingPaymentSlipView[], error };
}

export async function approvePaymentSlipAndActivateCampaign(slipId: string) {
  const supabase = createClient();
  const reviewedAt = new Date().toISOString();

  const slipRes = await supabase
    .from("payment_slips")
    .select("*")
    .eq("id", slipId)
    .maybeSingle();

  let campaignId: string | null = null;

  if (slipRes.data) {
    campaignId = slipRes.data.campaign_id as string;
    const { error: slipUpdateError } = await supabase
      .from("payment_slips")
      .update({ status: "approved", reviewed_at: reviewedAt })
      .eq("id", slipId);

    if (slipUpdateError && !isMissingTableError(slipUpdateError, "payment_slips")) {
      return { data: null, error: slipUpdateError };
    }
  } else if (isMissingTableError(slipRes.error, "payment_slips")) {
    campaignId = slipId;
  } else if (slipRes.error) {
    return { data: null, error: slipRes.error };
  } else {
    campaignId = slipId;
  }

  if (!campaignId) {
    return {
      data: null,
      error: new Error("Payment slip not found."),
    };
  }

  const { data: campaign, error: campaignError } = await supabase
    .from("campaigns")
    .update({
      is_active: true,
      payment_status: "approved",
    })
    .eq("id", campaignId)
    .select("*, songs(*)")
    .single();

  return {
    data: campaign as CampaignWithSong | null,
    error: campaignError,
  };
}

export async function rejectPaymentSlip(slipId: string, note?: string) {
  const supabase = createClient();
  const reviewedAt = new Date().toISOString();

  const slipRes = await supabase
    .from("payment_slips")
    .select("*")
    .eq("id", slipId)
    .maybeSingle();

  let campaignId: string | null = null;

  if (slipRes.data) {
    campaignId = slipRes.data.campaign_id as string;
    const { error: slipError } = await supabase
      .from("payment_slips")
      .update({
        status: "rejected",
        admin_note: note ?? "Payment slip rejected",
        reviewed_at: reviewedAt,
      })
      .eq("id", slipId);

    if (slipError && !isMissingTableError(slipError, "payment_slips")) {
      return { data: null, error: slipError };
    }
  } else if (isMissingTableError(slipRes.error, "payment_slips")) {
    campaignId = slipId;
  } else if (slipRes.error) {
    return { data: null, error: slipRes.error };
  } else {
    campaignId = slipId;
  }

  if (!campaignId) {
    return { data: null, error: new Error("Slip not found.") };
  }

  const { data, error } = await supabase
    .from("campaigns")
    .update({ payment_status: "rejected", is_active: false })
    .eq("id", campaignId)
    .select("*")
    .single();

  return { data, error };
}

export async function fetchFeaturedArtists(publishedOnly = true) {
  const supabase = createClient();
  let query = supabase
    .from("featured_artists")
    .select("*")
    .order("sort_order", { ascending: true });

  if (publishedOnly) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;

  if (error && isMissingTableError(error, "featured_artists")) {
    return { data: [] as FeaturedArtistRow[], error: null };
  }

  if (error) {
    return { data: [] as FeaturedArtistRow[], error };
  }

  return { data: (data ?? []) as FeaturedArtistRow[], error: null };
}

export async function upsertFeaturedArtist(
  input: Partial<FeaturedArtistRow> & {
    name: string;
    photo_url: string;
    song_name: string;
  },
) {
  const supabase = createClient();
  const payload = {
    name: input.name.trim(),
    photo_url: input.photo_url.trim(),
    song_name: input.song_name.trim(),
    category: (input.category || "Artist").trim(),
    is_verified: input.is_verified ?? true,
    sort_order: input.sort_order ?? 0,
    is_published: input.is_published ?? true,
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("featured_artists")
      .update(payload)
      .eq("id", input.id)
      .select("*")
      .single();

    if (error && isMissingTableError(error, "featured_artists")) {
      return {
        data: null,
        error: new Error(
          "featured_artists table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
        ),
      };
    }

    return { data: data as FeaturedArtistRow | null, error };
  }

  const { data, error } = await supabase
    .from("featured_artists")
    .insert(payload)
    .select("*")
    .single();

  if (error && isMissingTableError(error, "featured_artists")) {
    return {
      data: null,
      error: new Error(
        "featured_artists table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
      ),
    };
  }

  return { data: data as FeaturedArtistRow | null, error };
}

export async function deleteFeaturedArtist(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("featured_artists").delete().eq("id", id);

  if (error && isMissingTableError(error, "featured_artists")) {
    return {
      error: new Error(
        "featured_artists table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
      ),
    };
  }

  return { error };
}

export async function fetchNetworkStats() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("network_stats")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error && isMissingTableError(error, "network_stats")) {
    return { data: [] as NetworkStatRow[], error: null };
  }

  if (error) {
    return { data: [] as NetworkStatRow[], error };
  }

  return { data: (data ?? []) as NetworkStatRow[], error: null };
}

export async function upsertNetworkStat(
  input: Partial<NetworkStatRow> & {
    stat_key: string;
    label: string;
    value: string;
  },
) {
  const supabase = createClient();
  const payload = {
    stat_key: input.stat_key.trim(),
    label: input.label.trim(),
    value: input.value.trim(),
    sort_order: input.sort_order ?? 0,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("network_stats")
      .update(payload)
      .eq("id", input.id)
      .select("*")
      .single();

    if (error && isMissingTableError(error, "network_stats")) {
      return {
        data: null,
        error: new Error(
          "network_stats table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
        ),
      };
    }

    return { data: data as NetworkStatRow | null, error };
  }

  const { data, error } = await supabase
    .from("network_stats")
    .upsert(payload, { onConflict: "stat_key" })
    .select("*")
    .single();

  if (error && isMissingTableError(error, "network_stats")) {
    return {
      data: null,
      error: new Error(
        "network_stats table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
      ),
    };
  }

  return { data: data as NetworkStatRow | null, error };
}

export async function deleteNetworkStat(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("network_stats").delete().eq("id", id);

  if (error && isMissingTableError(error, "network_stats")) {
    return {
      error: new Error(
        "network_stats table is missing. Run supabase/migrations/20260727_featured_artists_table.sql.",
      ),
    };
  }

  return { error };
}

export async function fetchArtistSubmissions() {
  const supabase = createClient();
  const { data: campaigns, error: campaignsError } =
    await fetchArtistCampaignsWithStats();
  if (campaignsError) return { data: [] as SubmissionRow[], error: campaignsError };

  const campaignIds = campaigns.map((c) => c.id);
  if (campaignIds.length === 0) return { data: [] as SubmissionRow[], error: null };

  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .in("campaign_id", campaignIds)
    .order("created_at", { ascending: false });

  return { data: (data ?? []) as SubmissionRow[], error };
}

export async function fetchPendingPagesForAdmin() {
  const supabase = createClient();
  // Avoid `.not("proof_url", ...)` — that fails hard if the column is missing.
  // Filter client-side so admin load stays resilient until the migration is applied.
  const { data, error } = await supabase
    .from("pages")
    .select("*, profiles:user_id(full_name, phone_number)")
    .eq("is_verified", false)
    .order("created_at", { ascending: true });

  if (error) {
    return {
      data: [] as Array<PageRow & { profiles?: ProfileRow | ProfileRow[] | null }>,
      error,
    };
  }

  const pending = ((data ?? []) as Array<
    PageRow & { profiles?: ProfileRow | ProfileRow[] | null }
  >).filter((page) => pageHasProof(page));

  return { data: pending, error: null };
}

export async function approvePageVerification(pageId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("pages")
    .update({ is_verified: true })
    .eq("id", pageId)
    .select("*")
    .single();

  return { data: data as PageRow | null, error };
}

export async function rejectPageVerification(pageId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("pages")
    .update({ proof_url: null, is_verified: false })
    .eq("id", pageId)
    .select("*")
    .single();

  return { data: data as PageRow | null, error };
}

export async function fetchPendingSubmissionsForAdmin() {
  const supabase = createClient();
  const { data: clips, error } = await supabase
    .from("submitted_clips")
    .select("*")
    .in("status", ["pending_approval", "hold"]);

  if (error) {
    return { data: [], error };
  }

  const rows = sortSubmittedClips((clips ?? []) as SubmittedClipRow[], true);
  if (rows.length === 0) {
    return { data: [], error: null };
  }

  const creatorIds = [...new Set(rows.map((row) => row.creator_id))];
  const campaignIds = [...new Set(rows.map((row) => row.campaign_id))];
  const pageIds = [
    ...new Set(
      rows
        .map((row) => row.page_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  ];

  const profilesPromise = supabase
    .from("profiles")
    .select("id, full_name, phone_number")
    .in("id", creatorIds);

  const campaignsPromise = supabase
    .from("campaigns")
    .select(
      "id, cpm_rate, mandatory_hashtags, artist_mention_handle, song_id",
    )
    .in("id", campaignIds);

  const pagesPromise =
    pageIds.length > 0
      ? supabase
          .from("pages")
          .select("id, page_handle, platform")
          .in("id", pageIds)
      : Promise.resolve({
          data: [] as Array<{
            id: string;
            page_handle: string;
            platform: DbPagePlatform;
          }>,
          error: null,
        });

  const [profilesRes, campaignsRes, pagesRes] = await Promise.all([
    profilesPromise,
    campaignsPromise,
    pagesPromise,
  ]);

  const firstError =
    profilesRes.error ?? campaignsRes.error ?? pagesRes.error ?? null;
  if (firstError) {
    return { data: [], error: firstError };
  }

  const campaigns = campaignsRes.data ?? [];
  const songIds = [
    ...new Set(
      campaigns
        .map((campaign) => campaign.song_id as string | undefined)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  ];

  const songsById = new Map<string, Pick<SongRow, "id" | "title">>();
  if (songIds.length > 0) {
    const songsRes = await supabase
      .from("songs")
      .select("id, title")
      .in("id", songIds);

    if (songsRes.error) {
      return { data: [], error: songsRes.error };
    }

    for (const song of songsRes.data ?? []) {
      songsById.set(song.id, song);
    }
  }

  const profileById = new Map(
    (profilesRes.data ?? []).map((profile) => [profile.id, profile]),
  );
  const campaignById = new Map(
    campaigns.map((campaign) => [campaign.id, campaign]),
  );
  const pageById = new Map(
    (pagesRes.data ?? []).map((page) => [page.id, page]),
  );

  const enriched = rows.map((clip) => {
    const campaign = campaignById.get(clip.campaign_id);
    const song = campaign?.song_id
      ? songsById.get(campaign.song_id as string)
      : undefined;

    return {
      ...clip,
      profiles: profileById.get(clip.creator_id) ?? null,
      campaigns: campaign
        ? {
            id: campaign.id,
            cpm_rate: campaign.cpm_rate,
            mandatory_hashtags: campaign.mandatory_hashtags,
            artist_mention_handle: campaign.artist_mention_handle,
            songs: song ?? null,
          }
        : null,
      pages: clip.page_id ? (pageById.get(clip.page_id) ?? null) : null,
    };
  });

  return { data: enriched, error: null };
}

export async function rejectSubmittedClip(
  clipId: string,
  reason: ClipRejectionReason,
) {
  const supabase = createClient();

  const { data: clip, error: fetchError } = await supabase
    .from("submitted_clips")
    .select("*")
    .eq("id", clipId)
    .maybeSingle();

  if (fetchError || !clip) {
    return {
      data: null as SubmittedClipRow | null,
      error: fetchError ?? new Error("Clip submission not found."),
    };
  }

  const { data, error } = await supabase
    .from("submitted_clips")
    .update({
      status: "rejected",
      rejection_reason: reason,
    })
    .eq("id", clipId)
    .select("*")
    .single();

  if (error) {
    return { data: null, error };
  }

  await supabase
    .from("submissions")
    .update({ status: "rejected" })
    .eq("campaign_id", clip.campaign_id)
    .eq("video_url", clip.video_url);

  return { data: data as SubmittedClipRow, error: null };
}

export async function fetchPendingPayoutsForAdmin() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("payouts")
    .select("*, profiles:creator_id(full_name, phone_number, bank_details)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  type Row = PayoutRow & {
    profiles?: ProfileRow | ProfileRow[] | null;
  };

  const rows = (data ?? []) as Row[];
  const withFees = rows.map((row) => {
    const gross = Number(row.amount);
    return {
      ...row,
      gross_amount: gross,
      platform_fee: platformFeeAmount(gross),
      net_bank_transfer: netPayoutAmount(gross),
    };
  });

  return { data: withFees, error };
}

export async function markPayoutsPaid(payoutIds: string[]) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("payouts")
    .update({ status: "paid" })
    .in("id", payoutIds)
    .select("*");

  return { data: (data ?? []) as PayoutRow[], error };
}

export async function fetchAdminBudgetStats() {
  const supabase = createClient();
  const [{ data: campaigns }, { data: payouts }] = await Promise.all([
    supabase.from("campaigns").select("total_budget, remaining_budget, is_active"),
    supabase.from("payouts").select("amount, status"),
  ]);

  const activeBudget = (campaigns ?? [])
    .filter((c) => c.is_active)
    .reduce((sum, c) => sum + Number(c.remaining_budget ?? 0), 0);

  const pendingPayouts = (payouts ?? []).filter((p) => p.status === "pending");
  const pendingValue = pendingPayouts.reduce(
    (sum, p) => sum + Number(p.amount ?? 0),
    0,
  );
  const paidGross = (payouts ?? [])
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount ?? 0), 0);

  return {
    activeBudget,
    pendingPayoutCount: pendingPayouts.length,
    pendingPayoutValue: pendingValue,
    platformRevenueEarned:
      platformFeeAmount(paidGross) + platformFeeAmount(pendingValue),
  };
}
