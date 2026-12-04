export const PLATFORM_FEE_PERCENTAGE = 10;

export type DbRole = "creator" | "artist" | "admin";
export type DbPagePlatform = "tiktok" | "reels" | "facebook";
export type DbPackageType = "basic" | "trending" | "viral";
export type DbSubmissionStatus = "pending" | "approved" | "hold" | "rejected";
export type DbClipStatus =
  | "pending_approval"
  | "approved"
  | "rejected"
  | "hold";
export type DbPayoutStatus = "pending" | "paid" | "rejected";

export type ProfileRow = {
  id: string;
  role: DbRole;
  full_name: string | null;
  avatar_url: string | null;
  phone_number: string | null;
  bank_details: Record<string, unknown>;
  tiktok_handle?: string | null;
  instagram_handle?: string | null;
  facebook_url?: string | null;
  created_at: string;
};

export type CampaignTargetPlatform = "tiktok" | "instagram" | "facebook";

export type CampaignPlatformHandles = {
  tiktok?: string | null;
  instagram?: string | null;
  facebook?: string | null;
};

export type PageRow = {
  id: string;
  user_id: string;
  platform: DbPagePlatform;
  page_url: string;
  page_handle: string;
  bio_verification_code: string;
  is_verified: boolean;
  /** Optional until migration `20260727_pages_proof_url.sql` is applied. */
  proof_url?: string | null;
  created_at: string;
};

/** True when a page has a non-empty verification screenshot URL. */
export function pageHasProof(
  page: { proof_url?: string | null } | null | undefined,
): boolean {
  return typeof page?.proof_url === "string" && page.proof_url.trim().length > 0;
}

export type SongRow = {
  id: string;
  artist_id: string;
  title: string;
  genre: string;
  cover_art_url: string | null;
  snippet_audio_url: string;
  acrcloud_id: string | null;
  created_at: string;
};

export type ClipRejectionReason =
  | "harmful_content"
  | "wrong_audio"
  | "missing_hashtags_mentions";

export const CLIP_REJECTION_LABELS: Record<ClipRejectionReason, string> = {
  harmful_content: "Harmful Content",
  wrong_audio: "Wrong Audio",
  missing_hashtags_mentions: "Missing Hashtags/Mentions",
};

export type CampaignRow = {
  id: string;
  song_id: string;
  package_type: DbPackageType;
  cpm_rate: number;
  total_budget: number;
  remaining_budget: number;
  is_active: boolean;
  payment_status?: DbPaymentStatus;
  bank_slip_url?: string | null;
  payment_reference?: string | null;
  payment_submitted_at?: string | null;
  mandatory_hashtags?: string[];
  artist_mention_handle?: string | null;
  content_guidelines?: string | null;
  target_platforms?: CampaignTargetPlatform[];
  platform_handles?: CampaignPlatformHandles | null;
  created_at: string;
};

export type DbPaymentStatus =
  | "unpaid"
  | "pending_review"
  | "approved"
  | "rejected";

export type DbPaymentSlipStatus = "pending" | "approved" | "rejected";

export type PaymentSlipRow = {
  id: string;
  campaign_id: string;
  artist_id: string;
  slip_url: string;
  reference_number: string;
  amount: number;
  status: DbPaymentSlipStatus;
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
};

/** Normalized pending slip for admin UI (from `payment_slips` or `campaigns`). */
export type PendingPaymentSlipView = {
  id: string;
  campaign_id: string;
  artist_id: string;
  slip_url: string;
  reference_number: string;
  amount: number;
  status: DbPaymentSlipStatus;
  created_at: string;
  artist_name: string;
  song_title: string;
  source: "payment_slips" | "campaigns";
};

export function campaignHasBankSlip(
  campaign: { bank_slip_url?: string | null },
): boolean {
  return (
    typeof campaign.bank_slip_url === "string" &&
    campaign.bank_slip_url.trim().length > 0
  );
}

export type FeaturedArtistRow = {
  id: string;
  name: string;
  photo_url: string;
  song_name: string;
  category: string;
  is_verified: boolean;
  sort_order: number;
  is_published: boolean;
  created_at: string;
};

export type NetworkStatRow = {
  id: string;
  stat_key: string;
  label: string;
  value: string;
  sort_order: number;
  updated_at: string;
};

export type SubmissionRow = {
  id: string;
  creator_id: string;
  campaign_id: string;
  page_id: string;
  video_url: string;
  verified_views: number;
  status: DbSubmissionStatus;
  created_at: string;
};

export type SubmittedClipRow = {
  id: string;
  campaign_id: string;
  creator_id: string;
  page_id: string | null;
  video_url: string;
  status: DbClipStatus;
  verified_views: number;
  rejection_reason?: string | null;
  /** Present when migration uses `created_at`. */
  created_at?: string | null;
  /** Present on some DB environments instead of `created_at`. */
  submitted_at?: string | null;
};

/** Resolve clip submission time from either timestamp column. */
export function submittedClipTimestamp(
  row: { created_at?: string | null; submitted_at?: string | null },
): string {
  const value = row.created_at ?? row.submitted_at;
  return value ?? new Date(0).toISOString();
}

export function sortSubmittedClips<
  T extends { created_at?: string | null; submitted_at?: string | null },
>(rows: T[], ascending = false): T[] {
  return [...rows].sort((a, b) => {
    const aTime = Date.parse(submittedClipTimestamp(a));
    const bTime = Date.parse(submittedClipTimestamp(b));
    return ascending ? aTime - bTime : bTime - aTime;
  });
}

export type PayoutRow = {
  id: string;
  creator_id: string;
  amount: number;
  status: DbPayoutStatus;
  created_at: string;
};

export type CampaignWithSong = CampaignRow & {
  songs: SongRow | SongRow[] | null;
};

export function platformFeeAmount(grossLkr: number) {
  return (Number(grossLkr) * PLATFORM_FEE_PERCENTAGE) / 100;
}

export function netPayoutAmount(grossLkr: number) {
  return Number(grossLkr) - platformFeeAmount(grossLkr);
}

export function packageCpm(packageType: DbPackageType): 150 | 250 | 400 {
  if (packageType === "basic") return 150;
  if (packageType === "viral") return 400;
  return 250;
}

export function packageFromCpm(cpm: number): DbPackageType {
  if (cpm <= 150) return "basic";
  if (cpm >= 400) return "viral";
  return "trending";
}

export function uiPlatformToDb(
  platform: "instagram" | "tiktok" | "facebook",
): DbPagePlatform {
  if (platform === "instagram") return "reels";
  return platform;
}

export function dbPlatformToUi(
  platform: DbPagePlatform,
): "instagram" | "tiktok" | "facebook" {
  if (platform === "reels") return "instagram";
  return platform;
}

export function formatHandleDisplay(
  platform: DbPagePlatform,
  handle: string,
): string {
  const clean = handle.replace(/^@+/, "");
  return platform === "facebook" ? clean : `@${clean}`;
}

export function buildPageUrl(platform: DbPagePlatform, handle: string): string {
  const clean = handle.replace(/^@+/, "");
  if (platform === "tiktok") return `https://www.tiktok.com/@${clean}`;
  if (platform === "facebook") return `https://www.facebook.com/${clean}`;
  return `https://www.instagram.com/${clean}`;
}

export function unwrapSong(
  songs: SongRow | SongRow[] | null | undefined,
): SongRow | null {
  if (!songs) return null;
  return Array.isArray(songs) ? (songs[0] ?? null) : songs;
}

export function normalizeMandatoryHashtags(input: string): string[] {
  const tags = input
    .split(/[,\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));

  if (!tags.some((tag) => tag.toLowerCase() === "#we_reels")) {
    tags.unshift("#we_reels");
  }

  return tags;
}

export function normalizeArtistMentionHandle(input: string): string | null {
  const trimmed = input.trim().replace(/^@+/, "");
  if (!trimmed) return null;
  return `@${trimmed}`;
}
