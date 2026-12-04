"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Fingerprint,
  Home,
  Link2,
  LoaderCircle,
  LogOut,
  Plus,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DashboardAuthLoading,
  DashboardLoginRequired,
  useDashboardAuth,
} from "@/components/auth/DashboardAuthGate";
import {
  approvePageVerification,
  approvePaymentSlipAndActivateCampaign,
  deleteFeaturedArtist,
  deleteNetworkStat,
  fetchAdminBudgetStats,
  fetchFeaturedArtists,
  fetchNetworkStats,
  fetchPendingPagesForAdmin,
  fetchPendingPaymentSlips,
  fetchPendingPayoutsForAdmin,
  fetchPendingSubmissionsForAdmin,
  markPayoutsPaid,
  rejectPageVerification,
  rejectPaymentSlip,
  rejectSubmittedClip,
  upsertFeaturedArtist,
  upsertNetworkStat,
} from "@/lib/supabase/queries";
import type {
  ClipRejectionReason,
  DbPagePlatform,
  FeaturedArtistRow,
  NetworkStatRow,
  PendingPaymentSlipView,
  ProfileRow,
  SongRow,
} from "@/lib/supabase/types";
import {
  CLIP_REJECTION_LABELS,
  dbPlatformToUi,
  formatHandleDisplay,
  pageHasProof,
  submittedClipTimestamp,
} from "@/lib/supabase/types";
import { notifyWhatsApp } from "@/lib/whatsapp-client";

type AdminTab =
  | "verification"
  | "payouts"
  | "slips"
  | "showcase"
  | "fraud"
  | "disputes";
type BankName = "BOC" | "Sampath" | "Commercial" | "HNB";
type Platform = "tiktok" | "instagram" | "facebook";

type VerificationItem = {
  id: string;
  handle: string;
  platform: Platform;
  bioCode: string;
  screenshot: string;
  submittedAt: string;
  phoneNumber: string | null;
};

type ClipReviewItem = {
  id: string;
  songTitle: string;
  creatorName: string;
  creatorPhone: string | null;
  pageHandle: string;
  videoUrl: string;
  submittedAt: string;
  mandatoryHashtags: string[];
  artistMentionHandle: string | null;
};

const CLIP_REJECT_REASONS: readonly {
  value: ClipRejectionReason;
  label: string;
}[] = [
  { value: "harmful_content", label: "Harmful Content" },
  { value: "wrong_audio", label: "Wrong Audio" },
  { value: "missing_hashtags_mentions", label: "Missing Hashtags/Mentions" },
];

type PayoutItem = {
  id: string;
  creatorName: string;
  handle: string;
  phoneNumber: string | null;
  bank: string;
  bankFilterKey: BankName | "Other";
  accountNumber: string;
  accountName: string;
  grossAmount: number;
  platformFee: number;
  netBankTransfer: number;
  holdClearedOn: string;
  selected: boolean;
};

type AdminBudgetStats = {
  activeBudget: number;
  pendingPayoutCount: number;
  pendingPayoutValue: number;
  platformRevenueEarned: number;
};

type FraudItem = {
  id: string;
  clipTitle: string;
  creatorHandle: string;
  views: number;
  engagementRatio: number;
  deviceUuid: string;
  collisionCount: number;
  reason: string;
};

type DisputeItem = {
  id: string;
  pageUrl: string;
  platform: Platform;
  claimantHandle: string;
  currentOwnerHandle: string;
  lockKey: string;
  evidenceNote: string;
};

type PaymentSlipItem = {
  id: string;
  artistName: string;
  songTitle: string;
  amount: number;
  referenceNumber: string;
  slipUrl: string;
};

type FeaturedArtistForm = {
  id?: string;
  name: string;
  photo_url: string;
  song_name: string;
  category: string;
  is_verified: boolean;
  sort_order: number;
  is_published: boolean;
};

type NetworkStatForm = {
  id?: string;
  stat_key: string;
  label: string;
  value: string;
  sort_order: number;
};

const card =
  "rounded-3xl border border-white/[0.06] bg-[#0E111B]/40 p-8 transition-all duration-300 hover:border-white/15";
const labelClass =
  "text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase";

const TABS: readonly { id: AdminTab; label: string }[] = [
  { id: "verification", label: "Verification Desk" },
  { id: "payouts", label: "Payouts & CSV Export" },
  { id: "slips", label: "Pending Payment Slips" },
  { id: "showcase", label: "Manage Public Showcase" },
  { id: "fraud", label: "Fraud Radar" },
  { id: "disputes", label: "Page Dispute Desk" },
];

const EMPTY_ARTIST_FORM: FeaturedArtistForm = {
  name: "",
  photo_url: "",
  song_name: "",
  category: "Artist",
  is_verified: true,
  sort_order: 0,
  is_published: true,
};

const EMPTY_STAT_FORM: NetworkStatForm = {
  stat_key: "",
  label: "",
  value: "",
  sort_order: 0,
};

const BANKS: readonly BankName[] = ["BOC", "Sampath", "Commercial", "HNB"];

function unwrapProfile(
  profiles?: ProfileRow | ProfileRow[] | null,
): ProfileRow | null {
  if (!profiles) return null;
  return Array.isArray(profiles) ? (profiles[0] ?? null) : profiles;
}

function normalizeBankKey(name: string): BankName | "Other" {
  const lower = name.toLowerCase();
  if (lower.includes("boc") || lower.includes("ceylon")) return "BOC";
  if (lower.includes("sampath")) return "Sampath";
  if (lower.includes("commercial")) return "Commercial";
  if (lower.includes("hnb") || lower.includes("hatton")) return "HNB";
  return "Other";
}

function unwrapSong(
  songs?: SongRow | SongRow[] | null,
): SongRow | null {
  if (!songs) return null;
  return Array.isArray(songs) ? (songs[0] ?? null) : songs;
}

function mapPaymentSlip(row: PendingPaymentSlipView): PaymentSlipItem {
  return {
    id: row.id,
    artistName: row.artist_name,
    songTitle: row.song_title,
    amount: row.amount,
    referenceNumber: row.reference_number,
    slipUrl: row.slip_url,
  };
}

function artistToForm(row: FeaturedArtistRow): FeaturedArtistForm {
  return {
    id: row.id,
    name: row.name,
    photo_url: row.photo_url,
    song_name: row.song_name,
    category: row.category,
    is_verified: row.is_verified,
    sort_order: row.sort_order,
    is_published: row.is_published,
  };
}

function statToForm(row: NetworkStatRow): NetworkStatForm {
  return {
    id: row.id,
    stat_key: row.stat_key,
    label: row.label,
    value: row.value,
    sort_order: row.sort_order,
  };
}

function parseBankDetails(
  details: Record<string, unknown>,
  fullName: string | null,
) {
  const bank = String(
    details.bankName ?? details.bank_name ?? details.bank ?? "—",
  );
  const accountNumber = String(
    details.accountNumber ?? details.account_number ?? "—",
  );
  const accountName = String(
    details.accountName ?? details.account_name ?? fullName ?? "—",
  );
  return { bank, accountNumber, accountName };
}

function formatSubmittedAt(iso: string) {
  return new Date(iso).toLocaleString("en-LK", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapPageToVerification(
  page: {
    id: string;
    platform: DbPagePlatform;
    page_handle: string;
    bio_verification_code: string;
    proof_url?: string | null;
    created_at: string;
    profiles?: ProfileRow | ProfileRow[] | null;
  },
): VerificationItem {
  const profile = unwrapProfile(page.profiles);
  return {
    id: page.id,
    handle: formatHandleDisplay(page.platform, page.page_handle),
    platform: dbPlatformToUi(page.platform),
    bioCode: page.bio_verification_code,
    screenshot: pageHasProof(page) ? (page.proof_url as string) : "",
    submittedAt: formatSubmittedAt(page.created_at),
    phoneNumber: profile?.phone_number ?? null,
  };
}

function mapClipReview(
  row: {
    id: string;
    video_url: string;
    created_at?: string | null;
    submitted_at?: string | null;
    profiles?: {
      full_name?: string | null;
      phone_number?: string | null;
    } | null;
    pages?: {
      page_handle: string;
      platform: DbPagePlatform;
    } | {
      page_handle: string;
      platform: DbPagePlatform;
    }[] | null;
    campaigns?: {
      mandatory_hashtags?: string[] | null;
      artist_mention_handle?: string | null;
      songs?: Pick<SongRow, "title"> | Pick<SongRow, "title">[] | null;
    } | {
      mandatory_hashtags?: string[] | null;
      artist_mention_handle?: string | null;
      songs?: Pick<SongRow, "title"> | Pick<SongRow, "title">[] | null;
    }[] | null;
  },
): ClipReviewItem {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const page = Array.isArray(row.pages) ? row.pages[0] : row.pages;
  const campaign = Array.isArray(row.campaigns) ? row.campaigns[0] : row.campaigns;
  const songs = campaign?.songs;
  const song = Array.isArray(songs) ? songs[0] : songs;

  return {
    id: row.id,
    songTitle: song?.title ?? "Campaign",
    creatorName: profile?.full_name ?? "Unknown creator",
    creatorPhone: profile?.phone_number ?? null,
    pageHandle: page
      ? formatHandleDisplay(page.platform, page.page_handle)
      : "Unknown page",
    videoUrl: row.video_url,
    submittedAt: formatSubmittedAt(submittedClipTimestamp(row)),
    mandatoryHashtags:
      campaign?.mandatory_hashtags?.length
        ? campaign.mandatory_hashtags
        : ["#we_reels"],
    artistMentionHandle: campaign?.artist_mention_handle ?? null,
  };
}

function formatLkr(amount: number) {
  return `LKR ${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatViews(views: number) {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

function platformLabel(platform: Platform) {
  if (platform === "instagram") return "Instagram Reels";
  if (platform === "facebook") return "Facebook Reels";
  return "TikTok";
}

const initialFraud: FraudItem[] = [];

const initialDisputes: DisputeItem[] = [];

export default function AdminControlRoomPage() {
  const auth = useDashboardAuth(
    "Please log in to access the admin control room.",
  );
  const [tab, setTab] = useState<AdminTab>("verification");
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [pendingClips, setPendingClips] = useState<ClipReviewItem[]>([]);
  const [rejectReasonByClip, setRejectReasonByClip] = useState<
    Record<string, ClipRejectionReason>
  >({});
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [fraudItems, setFraudItems] = useState(initialFraud);
  const [disputes, setDisputes] = useState(initialDisputes);
  const [paymentSlips, setPaymentSlips] = useState<PaymentSlipItem[]>([]);
  const [featuredArtists, setFeaturedArtists] = useState<FeaturedArtistRow[]>(
    [],
  );
  const [networkStats, setNetworkStats] = useState<NetworkStatRow[]>([]);
  const [artistForm, setArtistForm] = useState<FeaturedArtistForm>(
    EMPTY_ARTIST_FORM,
  );
  const [statForm, setStatForm] = useState<NetworkStatForm>(EMPTY_STAT_FORM);
  const [showcaseSaving, setShowcaseSaving] = useState(false);
  const [budgetStats, setBudgetStats] = useState<AdminBudgetStats | null>(null);
  const [pendingSubmissionCount, setPendingSubmissionCount] = useState(0);
  const [bankFilter, setBankFilter] = useState<BankName | "All">("All");
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [payoutActionLoading, setPayoutActionLoading] = useState(false);
  const [whatsappBadge] = useState("WhatsApp Auto-Alerts: Active");

  const filteredPayouts = useMemo(
    () =>
      bankFilter === "All"
        ? payouts
        : payouts.filter((item) => item.bankFilterKey === bankFilter),
    [bankFilter, payouts],
  );

  const selectedPayouts = filteredPayouts.filter((item) => item.selected);

  const loadAdminData = useCallback(async () => {
    if (auth.status !== "authed") return;

    setLoading(true);
    setLoadError(null);

    const [
      pagesRes,
      payoutsRes,
      statsRes,
      submissionsRes,
      slipsRes,
      artistsRes,
      networkRes,
    ] = await Promise.all([
      fetchPendingPagesForAdmin(),
      fetchPendingPayoutsForAdmin(),
      fetchAdminBudgetStats(),
      fetchPendingSubmissionsForAdmin(),
      fetchPendingPaymentSlips(),
      fetchFeaturedArtists(false),
      fetchNetworkStats(),
    ]);

    const errors = [
      pagesRes.error,
      payoutsRes.error,
      submissionsRes.error,
      slipsRes.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      setLoadError(errors[0]?.message ?? "Failed to load admin data");
    }

    if (artistsRes.error) {
      console.warn("[featured_artists]", artistsRes.error.message);
    }
    if (networkRes.error) {
      console.warn("[network_stats]", networkRes.error.message);
    }

    setVerifications(
      (pagesRes.data ?? [])
        .filter((page) => pageHasProof(page))
        .map(mapPageToVerification),
    );

    const mappedClips = (submissionsRes.data ?? []).map(mapClipReview);
    setPendingClips(mappedClips);
    setRejectReasonByClip((prev) => {
      const next: Record<string, ClipRejectionReason> = {};
      for (const clip of mappedClips) {
        next[clip.id] = prev[clip.id] ?? "harmful_content";
      }
      return next;
    });

    setPayouts(
      (payoutsRes.data ?? []).map((row) => {
        const profile = unwrapProfile(row.profiles);
        const bankInfo = parseBankDetails(
          profile?.bank_details ?? {},
          profile?.full_name ?? null,
        );
        return {
          id: row.id,
          creatorName: profile?.full_name ?? "Unknown creator",
          handle: profile?.full_name
            ? profile.full_name
            : `ID ${row.creator_id.slice(0, 8)}`,
          phoneNumber: profile?.phone_number ?? null,
          bank: bankInfo.bank,
          bankFilterKey: normalizeBankKey(bankInfo.bank),
          accountNumber: bankInfo.accountNumber,
          accountName: bankInfo.accountName,
          grossAmount: row.gross_amount,
          platformFee: row.platform_fee,
          netBankTransfer: row.net_bank_transfer,
          holdClearedOn: formatSubmittedAt(row.created_at).slice(0, 10),
          selected: true,
        };
      }),
    );

    setBudgetStats(statsRes);
    setPendingSubmissionCount(mappedClips.length);
    setPaymentSlips((slipsRes.data ?? []).map(mapPaymentSlip));
    setFeaturedArtists(artistsRes.data ?? []);
    setNetworkStats(networkRes.data ?? []);
    setLoading(false);
  }, [auth.status]);

  useEffect(() => {
    if (auth.status === "authed") {
      void loadAdminData();
    } else if (auth.status === "guest") {
      setLoading(false);
    }
  }, [auth.status, loadAdminData]);

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }

  async function queuePayoutWhatsAppAlerts(
    rows: PayoutItem[],
    source: "mark_paid" | "csv_export",
  ) {
    const items = rows
      .filter((row) => Boolean(row.phoneNumber))
      .map((row) => ({
        phoneNumber: row.phoneNumber as string,
        amountNet: row.netBankTransfer,
        bankName: row.bank,
        refCode: `WR-${source === "csv_export" ? "CSV" : "PAY"}-${row.id.slice(0, 8).toUpperCase()}`,
      }));

    if (items.length === 0) return;

    await notifyWhatsApp({
      type: "payout_processed_batch",
      items,
    });
  }

  async function approveVerification(id: string) {
    const target = verifications.find((item) => item.id === id);
    setActionId(id);
    const { error } = await approvePageVerification(id);
    setActionId(null);
    if (error) {
      flash(`Approve failed · ${error.message}`);
      return;
    }

    if (target?.phoneNumber) {
      await notifyWhatsApp({
        type: "page_approved",
        phoneNumber: target.phoneNumber,
        handle: target.handle,
      });
    }

    flash("Page approved · Unique DB lock activated · WhatsApp alert queued");
    await loadAdminData();
  }

  async function rejectVerification(id: string) {
    const target = verifications.find((item) => item.id === id);
    setActionId(id);
    const { error } = await rejectPageVerification(id);
    setActionId(null);
    if (error) {
      flash(`Reject failed · ${error.message}`);
      return;
    }

    if (target?.phoneNumber) {
      await notifyWhatsApp({
        type: "page_rejected",
        phoneNumber: target.phoneNumber,
        handle: target.handle,
        reason:
          "Bio screenshot did not clearly show the verification code.",
      });
    }

    flash("Proof rejected · WhatsApp alert queued");
    await loadAdminData();
  }

  async function rejectClip(id: string) {
    const target = pendingClips.find((item) => item.id === id);
    const reason = rejectReasonByClip[id] ?? "harmful_content";
    const reasonLabel = CLIP_REJECTION_LABELS[reason];

    setActionId(id);
    const { error } = await rejectSubmittedClip(id, reason);
    setActionId(null);

    if (error) {
      flash(`Reject failed · ${error.message}`);
      return;
    }

    if (target?.creatorPhone) {
      await notifyWhatsApp({
        type: "clip_rejected",
        phoneNumber: target.creatorPhone,
        songTitle: target.songTitle,
        reason: reasonLabel,
      });
    }

    flash("Clip rejected · no payout · WhatsApp alert queued");
    await loadAdminData();
  }

  function togglePayout(id: string) {
    setPayouts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item,
      ),
    );
  }

  function toggleAllFiltered(selected: boolean) {
    const ids = new Set(filteredPayouts.map((item) => item.id));
    setPayouts((prev) =>
      prev.map((item) =>
        ids.has(item.id) ? { ...item, selected } : item,
      ),
    );
  }

  async function downloadCorporateCsv() {
    const rows = selectedPayouts.length > 0 ? selectedPayouts : filteredPayouts;
    if (rows.length === 0) {
      flash("No payout rows available for export");
      return;
    }

    const header = [
      "Beneficiary Name",
      "Account Number",
      "Bank Code",
      "Amount (LKR)",
      "Gross Amount (LKR)",
      "Platform Fee (LKR)",
      "Narration",
      "Creator Handle",
    ];

    const body = rows.map((row) => [
      csvEscape(row.accountName),
      csvEscape(row.accountNumber),
      csvEscape(bankCode(row.bankFilterKey)),
      row.netBankTransfer.toFixed(2),
      row.grossAmount.toFixed(2),
      row.platformFee.toFixed(2),
      csvEscape(`WE REELS payout ${row.id}`),
      csvEscape(row.handle),
    ]);

    const csv = [header.join(","), ...body.map((line) => line.join(","))].join(
      "\n",
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `we-reels-corporate-pay-${bankFilter.toLowerCase()}-${stamp}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);

    await queuePayoutWhatsAppAlerts(rows, "csv_export");
    flash("Corporate Pay CSV downloaded · WhatsApp alerts queued");
  }

  async function markSelectedPaid() {
    const ids = selectedPayouts.map((item) => item.id);
    if (ids.length === 0) {
      flash("Select at least one payout row");
      return;
    }
    const rowsForAlert = [...selectedPayouts];
    setPayoutActionLoading(true);
    const { error } = await markPayoutsPaid(ids);
    if (error) {
      setPayoutActionLoading(false);
      flash(`Mark paid failed · ${error.message}`);
      return;
    }

    await queuePayoutWhatsAppAlerts(rowsForAlert, "mark_paid");
    setPayoutActionLoading(false);
    flash("Marked as paid · WhatsApp alerts queued");
    await loadAdminData();
  }

  function freezeAccount(id: string) {
    setFraudItems((prev) => prev.filter((item) => item.id !== id));
    flash("Account frozen · payouts paused");
  }

  function dismissFlag(id: string) {
    setFraudItems((prev) => prev.filter((item) => item.id !== id));
    flash("Fraud flag dismissed");
  }

  function requestManualVerification(id: string) {
    flash(`Manual verification requested · ${id}`);
  }

  function reassignLock(id: string) {
    setDisputes((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) return prev;
      flash(
        `Lock reassigned · ${target.lockKey} → ${target.claimantHandle}`,
      );
      return prev.filter((item) => item.id !== id);
    });
  }

  function keepCurrentOwner(id: string) {
    setDisputes((prev) => prev.filter((item) => item.id !== id));
    flash("Dispute closed · current owner retained");
  }

  async function approveSlip(id: string) {
    setActionId(id);
    const { error } = await approvePaymentSlipAndActivateCampaign(id);
    setActionId(null);
    if (error) {
      flash(`Approve failed · ${error.message}`);
      return;
    }
    flash("Payment approved · campaign activated");
    await loadAdminData();
  }

  async function rejectSlip(id: string) {
    setActionId(id);
    const { error } = await rejectPaymentSlip(id);
    setActionId(null);
    if (error) {
      flash(`Reject failed · ${error.message}`);
      return;
    }
    flash("Payment slip rejected");
    await loadAdminData();
  }

  async function saveFeaturedArtist() {
    if (!artistForm.name.trim() || !artistForm.photo_url.trim()) {
      flash("Artist name and photo URL are required");
      return;
    }
    setShowcaseSaving(true);
    const { error } = await upsertFeaturedArtist(artistForm);
    setShowcaseSaving(false);
    if (error) {
      flash(`Save failed · ${error.message}`);
      return;
    }
    flash(artistForm.id ? "Featured artist updated" : "Featured artist added");
    setArtistForm(EMPTY_ARTIST_FORM);
    await loadAdminData();
  }

  async function removeFeaturedArtist(id: string) {
    setActionId(id);
    const { error } = await deleteFeaturedArtist(id);
    setActionId(null);
    if (error) {
      flash(`Delete failed · ${error.message}`);
      return;
    }
    flash("Featured artist removed");
    if (artistForm.id === id) setArtistForm(EMPTY_ARTIST_FORM);
    await loadAdminData();
  }

  async function saveNetworkStat() {
    if (!statForm.stat_key.trim() || !statForm.label.trim()) {
      flash("Stat key and label are required");
      return;
    }
    setShowcaseSaving(true);
    const { error } = await upsertNetworkStat(statForm);
    setShowcaseSaving(false);
    if (error) {
      flash(`Save failed · ${error.message}`);
      return;
    }
    flash(statForm.id ? "Network stat updated" : "Network stat added");
    setStatForm(EMPTY_STAT_FORM);
    await loadAdminData();
  }

  async function removeNetworkStat(id: string) {
    setActionId(id);
    const { error } = await deleteNetworkStat(id);
    setActionId(null);
    if (error) {
      flash(`Delete failed · ${error.message}`);
      return;
    }
    flash("Network stat removed");
    if (statForm.id === id) setStatForm(EMPTY_STAT_FORM);
    await loadAdminData();
  }

  if (auth.status === "loading") {
    return <DashboardAuthLoading label="Loading admin control room…" />;
  }

  if (auth.status === "guest") {
    return (
      <DashboardLoginRequired
        loginHref={auth.loginHref}
        message={auth.message}
        title="Admin access required"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#08090D] text-slate-100">
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-sm font-medium tracking-[0.18em]">
                WE REELS
              </Link>
              <span className="hidden h-4 w-px bg-white/10 sm:block" />
              <div>
                <p className="text-sm font-medium tracking-tight text-white">
                  Admin Control Room
                </p>
                <p className="text-[10px] font-mono tracking-[0.16em] text-slate-500 uppercase">
                  ops@we-reels.lk
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] text-emerald-300">
                <Activity className="size-3.5" strokeWidth={1.75} />
                System Healthy
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-3 py-1.5 text-[11px] text-[#A5B4FC]">
                {whatsappBadge}
              </span>
              <Link
                href="/"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/[0.06] text-slate-400 transition hover:border-white/15 hover:text-white"
                aria-label="Home"
              >
                <Home className="size-3.5" strokeWidth={1.75} />
              </Link>
              <button
                type="button"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/[0.06] text-slate-400 transition hover:border-white/15 hover:text-white"
                aria-label="Logout"
              >
                <LogOut className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 md:gap-8">
            <StatCounter
              label="Active budget managed"
              value={
                loading && !budgetStats
                  ? "—"
                  : formatLkr(budgetStats?.activeBudget ?? 0)
              }
            />
            <StatCounter
              label="Pending payouts"
              value={
                loading && !budgetStats
                  ? "—"
                  : String(budgetStats?.pendingPayoutCount ?? payouts.length)
              }
            />
            <StatCounter
              label="Payout queue value"
              value={
                loading && !budgetStats
                  ? "—"
                  : formatLkr(
                      budgetStats?.pendingPayoutValue ??
                        payouts.reduce((sum, item) => sum + item.grossAmount, 0),
                    )
              }
            />
            <StatCounter
              label="Total platform revenue earned"
              value={
                loading && !budgetStats
                  ? "—"
                  : formatLkr(budgetStats?.platformRevenueEarned ?? 0)
              }
            />
            <StatCounter
              label="Open verification queue"
              value={loading ? "—" : String(verifications.length)}
            />
            <StatCounter
              label="Pending submissions"
              value={loading ? "—" : String(pendingSubmissionCount)}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8 md:px-8 md:py-12">
        {loadError ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-rose-400/20 bg-rose-500/10 px-6 py-4">
            <p className="text-sm text-rose-200">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadAdminData()}
              className="rounded-2xl border border-white/[0.06] px-4 py-2 text-xs text-slate-300 transition hover:border-white/15 hover:text-white"
            >
              Retry load
            </button>
          </div>
        ) : null}

        <div className="flex justify-center">
          <nav
            className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/[0.06] bg-[#0E111B]/40 p-1.5 backdrop-blur-xl"
            aria-label="Admin control room tabs"
          >
            {TABS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={[
                    "shrink-0 rounded-full px-4 py-2 text-sm transition-all duration-300",
                    active
                      ? "bg-[#6366F1] text-white"
                      : "text-slate-400 hover:text-white",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <AnimatePresence mode="wait">
          {tab === "verification" ? (
            <motion.section
              key="verification"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Approvals"
                title="Verification Desk"
                body="Review bio proofs and pending clip submissions. Reject clips that violate content safety or campaign rules."
              />

              {loading ? (
                <LoadingPanel label="Loading verification queue…" />
              ) : verifications.length === 0 && pendingClips.length === 0 ? (
                <EmptyState message="Verification queue is clear." />
              ) : (
                <div className="space-y-10">
                  {pendingClips.length > 0 ? (
                    <div className="space-y-6">
                      <div>
                        <p className={labelClass}>Pending clip submissions</p>
                        <h3 className="mt-2 text-lg font-medium tracking-tight text-white">
                          {pendingClips.length} clip
                          {pendingClips.length === 1 ? "" : "s"} awaiting review
                        </h3>
                      </div>
                      <div className="grid gap-8 lg:grid-cols-2">
                        {pendingClips.map((item) => {
                          const busy = actionId === item.id;
                          const reason =
                            rejectReasonByClip[item.id] ?? "harmful_content";
                          return (
                            <article key={item.id} className={card}>
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <p className={labelClass}>Clip submission</p>
                                  <h3 className="mt-3 text-xl font-medium tracking-tight text-white">
                                    {item.songTitle}
                                  </h3>
                                  <p className="mt-1 text-sm text-slate-400">
                                    {item.creatorName} · {item.pageHandle}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    Submitted {item.submittedAt}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-5 space-y-2 text-xs text-slate-400">
                                <p>
                                  <span className="text-slate-500">Hashtags</span> ·{" "}
                                  {item.mandatoryHashtags.join(" ")}
                                </p>
                                {item.artistMentionHandle ? (
                                  <p>
                                    <span className="text-slate-500">Mention</span> ·{" "}
                                    {item.artistMentionHandle}
                                  </p>
                                ) : null}
                                <a
                                  href={item.videoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[#A5B4FC] hover:underline"
                                >
                                  Open reel URL
                                </a>
                              </div>

                              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
                                <div className="flex-1">
                                  <label
                                    htmlFor={`reject-reason-${item.id}`}
                                    className="mb-2 block text-xs text-slate-400"
                                  >
                                    Rejection reason
                                  </label>
                                  <select
                                    id={`reject-reason-${item.id}`}
                                    value={reason}
                                    onChange={(e) =>
                                      setRejectReasonByClip((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.value as ClipRejectionReason,
                                      }))
                                    }
                                    className="w-full rounded-2xl border border-white/[0.07] bg-[#08090D]/60 px-4 py-3 text-sm text-white outline-none focus:border-[#6366F1]/45"
                                  >
                                    {CLIP_REJECT_REASONS.map((option) => (
                                      <option key={option.value} value={option.value}>
                                        {option.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void rejectClip(item.id)}
                                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-500/90 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[160px]"
                                >
                                  {busy ? (
                                    <LoaderCircle
                                      className="size-4 animate-spin"
                                      strokeWidth={1.75}
                                    />
                                  ) : (
                                    <XCircle className="size-4" strokeWidth={1.75} />
                                  )}
                                  Reject Clip
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {verifications.length > 0 ? (
                <div className="grid gap-8 lg:grid-cols-2">
                  {verifications.map((item) => {
                    const busy = actionId === item.id;
                    return (
                    <article key={item.id} className={card}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className={labelClass}>{platformLabel(item.platform)}</p>
                          <h3 className="mt-3 text-xl font-medium tracking-tight text-white">
                            {item.handle}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            Submitted {item.submittedAt}
                          </p>
                        </div>
                        <code className="rounded-full border border-white/[0.06] bg-[#08090D]/60 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-slate-300">
                          {item.bioCode}
                        </code>
                      </div>

                      <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#08090D]/70">
                        <img
                          src={item.screenshot}
                          alt={`${item.handle} bio screenshot`}
                          className="mx-auto max-h-72 w-full object-contain"
                        />
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void approveVerification(item.id)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busy ? (
                            <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                          ) : (
                            <ShieldCheck className="size-4" strokeWidth={1.75} />
                          )}
                          Approve &amp; Lock DB
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void rejectVerification(item.id)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-500/90 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busy ? (
                            <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                          ) : (
                            <XCircle className="size-4" strokeWidth={1.75} />
                          )}
                          Reject Proof
                        </button>
                      </div>
                    </article>
                    );
                  })}
                </div>
                  ) : null}
                </div>
              )}
            </motion.section>
          ) : null}

          {tab === "payouts" ? (
            <motion.section
              key="payouts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionIntro
                  eyebrow="Settlement"
                  title="Payouts & CSV Export"
                  body="Creators past LKR 2,500 with cleared 3–5 day holds. CSV exports net bank transfer after the 10% platform fee."
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={downloadCorporateCsv}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5]"
                  >
                    <Download className="size-4" strokeWidth={1.75} />
                    Download Corporate Pay CSV
                  </button>
                  <button
                    type="button"
                    disabled={payoutActionLoading}
                    onClick={() => void markSelectedPaid()}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-3 text-sm text-slate-300 transition hover:border-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {payoutActionLoading ? (
                      <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                    ) : (
                      <CheckCircle2 className="size-4" strokeWidth={1.75} />
                    )}
                    Mark as Paid
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <FilterChip
                  active={bankFilter === "All"}
                  onClick={() => setBankFilter("All")}
                  label="All banks"
                />
                {BANKS.map((bank) => (
                  <FilterChip
                    key={bank}
                    active={bankFilter === bank}
                    onClick={() => setBankFilter(bank)}
                    label={bank}
                  />
                ))}
              </div>

              <div className="overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0E111B]/40">
                {loading ? (
                  <LoadingPanel label="Loading pending payouts…" />
                ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        <th className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={
                              filteredPayouts.length > 0 &&
                              filteredPayouts.every((item) => item.selected)
                            }
                            onChange={(e) => toggleAllFiltered(e.target.checked)}
                            className="size-4 rounded border-white/20 bg-transparent"
                            aria-label="Select all filtered payouts"
                          />
                        </th>
                        {[
                          "Creator",
                          "Bank",
                          "Account",
                          "Gross amount",
                          "Platform revenue (10%)",
                          "Net bank transfer",
                          "Hold cleared",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="px-6 py-4 text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayouts.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-white/[0.04] last:border-0"
                          >
                            <td className="px-6 py-5">
                              <input
                                type="checkbox"
                                checked={item.selected}
                                onChange={() => togglePayout(item.id)}
                                className="size-4 rounded border-white/20 bg-transparent"
                                aria-label={`Select ${item.handle}`}
                              />
                            </td>
                            <td className="px-6 py-5">
                              <p className="font-medium tracking-tight text-white">
                                {item.creatorName}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.handle}
                              </p>
                            </td>
                            <td className="px-6 py-5 text-slate-300">{item.bank}</td>
                            <td className="px-6 py-5">
                              <p className="font-mono text-xs text-slate-300">
                                {item.accountNumber}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.accountName}
                              </p>
                            </td>
                            <td className="px-6 py-5 text-slate-200">
                              {formatLkr(item.grossAmount)}
                            </td>
                            <td className="px-6 py-5 text-indigo-300">
                              {formatLkr(item.platformFee)}
                            </td>
                            <td className="px-6 py-5 font-medium text-emerald-300">
                              {formatLkr(item.netBankTransfer)}
                            </td>
                            <td className="px-6 py-5 text-slate-400">
                              {item.holdClearedOn}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                )}
                {!loading && filteredPayouts.length === 0 ? (
                  <div className="px-6 py-10 text-center text-sm text-slate-500">
                    No payouts for this bank filter.
                  </div>
                ) : null}
              </div>
            </motion.section>
          ) : null}

          {tab === "slips" ? (
            <motion.section
              key="slips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Campaign funding"
                title="Pending Payment Slips"
                body="Review artist bank transfer proofs, then approve to activate campaigns or reject invalid slips."
              />

              {loading ? (
                <LoadingPanel label="Loading pending payment slips…" />
              ) : paymentSlips.length === 0 ? (
                <EmptyState message="No pending payment slips." />
              ) : (
                <div className="grid gap-8 lg:grid-cols-2">
                  {paymentSlips.map((item) => {
                    const busy = actionId === item.id;
                    return (
                      <article key={item.id} className={card}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className={labelClass}>Artist payment slip</p>
                            <h3 className="mt-3 text-xl font-medium tracking-tight text-white">
                              {item.artistName}
                            </h3>
                            <p className="mt-1 text-sm text-slate-400">
                              {item.songTitle}
                            </p>
                          </div>
                          <span className="rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-3 py-1.5 font-mono text-[11px] text-[#A5B4FC]">
                            {formatLkr(item.amount)}
                          </span>
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl border border-white/[0.06] bg-[#08090D]/50 p-4">
                            <p className={labelClass}>Reference number</p>
                            <p className="mt-2 font-mono text-sm text-slate-200">
                              {item.referenceNumber}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/[0.06] bg-[#08090D]/50 p-4">
                            <p className={labelClass}>Amount</p>
                            <p className="mt-2 text-sm font-medium text-emerald-300">
                              {formatLkr(item.amount)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#08090D]/70">
                          <img
                            src={item.slipUrl}
                            alt={`${item.artistName} payment slip`}
                            className="mx-auto max-h-72 w-full object-contain"
                          />
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void approveSlip(item.id)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busy ? (
                              <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                            ) : (
                              <CheckCircle2 className="size-4" strokeWidth={1.75} />
                            )}
                            Approve Payment &amp; Activate Campaign
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void rejectSlip(item.id)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-500/90 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busy ? (
                              <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                            ) : (
                              <XCircle className="size-4" strokeWidth={1.75} />
                            )}
                            Reject Slip
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </motion.section>
          ) : null}

          {tab === "showcase" ? (
            <motion.section
              key="showcase"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-12 md:space-y-16"
            >
              <SectionIntro
                eyebrow="Public homepage"
                title="Manage Public Showcase"
                body="Curate featured artists and network stats shown on the public landing page."
              />

              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="text-xl font-medium tracking-tight text-white">
                    Featured Artists CMS
                  </h3>
                  <button
                    type="button"
                    onClick={() => setArtistForm(EMPTY_ARTIST_FORM)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-2.5 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                  >
                    <Plus className="size-4" strokeWidth={1.75} />
                    Add New
                  </button>
                </div>

                {loading ? (
                  <LoadingPanel label="Loading featured artists…" />
                ) : (
                  <div className="grid gap-8 xl:grid-cols-2">
                    <div className="space-y-4">
                      {featuredArtists.length === 0 ? (
                        <EmptyState message="No featured artists yet." />
                      ) : (
                        featuredArtists.map((item) => (
                          <article
                            key={item.id}
                            className="flex items-start gap-4 rounded-3xl border border-white/[0.06] bg-[#0E111B]/40 p-5"
                          >
                            <img
                              src={item.photo_url}
                              alt={item.name}
                              className="size-14 shrink-0 rounded-2xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-white">{item.name}</p>
                              <p className="mt-1 text-sm text-slate-400">
                                {item.song_name} · {item.category}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">
                                Order {item.sort_order}
                                {item.is_verified ? " · Verified" : ""}
                                {item.is_published ? " · Published" : " · Draft"}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() => setArtistForm(artistToForm(item))}
                                className="rounded-xl border border-white/[0.06] px-3 py-2 text-xs text-slate-300 transition hover:border-[#6366F1]/40 hover:text-white"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={actionId === item.id}
                                onClick={() => void removeFeaturedArtist(item.id)}
                                className="inline-flex items-center gap-1 rounded-xl border border-rose-400/20 px-3 py-2 text-xs text-rose-300 transition hover:border-rose-400/40 disabled:opacity-60"
                              >
                                <Trash2 className="size-3.5" strokeWidth={1.75} />
                                Delete
                              </button>
                            </div>
                          </article>
                        ))
                      )}
                    </div>

                    <form
                      className={card}
                      onSubmit={(e) => {
                        e.preventDefault();
                        void saveFeaturedArtist();
                      }}
                    >
                      <p className={labelClass}>
                        {artistForm.id ? "Edit artist" : "Add artist"}
                      </p>
                      <div className="mt-6 space-y-4">
                        <FormField
                          label="Name"
                          value={artistForm.name}
                          onChange={(value) =>
                            setArtistForm((prev) => ({ ...prev, name: value }))
                          }
                        />
                        <FormField
                          label="Photo URL"
                          value={artistForm.photo_url}
                          onChange={(value) =>
                            setArtistForm((prev) => ({
                              ...prev,
                              photo_url: value,
                            }))
                          }
                        />
                        <FormField
                          label="Song name"
                          value={artistForm.song_name}
                          onChange={(value) =>
                            setArtistForm((prev) => ({
                              ...prev,
                              song_name: value,
                            }))
                          }
                        />
                        <FormField
                          label="Category"
                          value={artistForm.category}
                          onChange={(value) =>
                            setArtistForm((prev) => ({
                              ...prev,
                              category: value,
                            }))
                          }
                        />
                        <FormField
                          label="Sort order"
                          type="number"
                          value={String(artistForm.sort_order)}
                          onChange={(value) =>
                            setArtistForm((prev) => ({
                              ...prev,
                              sort_order: Number(value) || 0,
                            }))
                          }
                        />
                        <label className="flex items-center gap-3 text-sm text-slate-300">
                          <input
                            type="checkbox"
                            checked={artistForm.is_verified}
                            onChange={(e) =>
                              setArtistForm((prev) => ({
                                ...prev,
                                is_verified: e.target.checked,
                              }))
                            }
                            className="size-4 rounded border-white/20 bg-transparent"
                          />
                          Verified badge
                        </label>
                        <label className="flex items-center gap-3 text-sm text-slate-300">
                          <input
                            type="checkbox"
                            checked={artistForm.is_published}
                            onChange={(e) =>
                              setArtistForm((prev) => ({
                                ...prev,
                                is_published: e.target.checked,
                              }))
                            }
                            className="size-4 rounded border-white/20 bg-transparent"
                          />
                          Published on homepage
                        </label>
                      </div>
                      <button
                        type="submit"
                        disabled={showcaseSaving}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {showcaseSaving ? (
                          <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                        ) : null}
                        {artistForm.id ? "Update Artist" : "Save Artist"}
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="text-xl font-medium tracking-tight text-white">
                    Network / Top Creator Stats CMS
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStatForm(EMPTY_STAT_FORM)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-2.5 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                  >
                    <Plus className="size-4" strokeWidth={1.75} />
                    Add New
                  </button>
                </div>

                {loading ? (
                  <LoadingPanel label="Loading network stats…" />
                ) : (
                  <div className="grid gap-8 xl:grid-cols-2">
                    <div className="space-y-4">
                      {networkStats.length === 0 ? (
                        <EmptyState message="No network stats yet." />
                      ) : (
                        networkStats.map((item) => (
                          <article
                            key={item.id}
                            className="flex items-start justify-between gap-4 rounded-3xl border border-white/[0.06] bg-[#0E111B]/40 p-5"
                          >
                            <div>
                              <p className={labelClass}>{item.stat_key}</p>
                              <p className="mt-2 font-medium text-white">
                                {item.label}
                              </p>
                              <p className="mt-1 text-2xl font-light tracking-tight text-[#A5B4FC]">
                                {item.value}
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">
                                Sort order {item.sort_order}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() => setStatForm(statToForm(item))}
                                className="rounded-xl border border-white/[0.06] px-3 py-2 text-xs text-slate-300 transition hover:border-[#6366F1]/40 hover:text-white"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={actionId === item.id}
                                onClick={() => void removeNetworkStat(item.id)}
                                className="inline-flex items-center gap-1 rounded-xl border border-rose-400/20 px-3 py-2 text-xs text-rose-300 transition hover:border-rose-400/40 disabled:opacity-60"
                              >
                                <Trash2 className="size-3.5" strokeWidth={1.75} />
                                Delete
                              </button>
                            </div>
                          </article>
                        ))
                      )}
                    </div>

                    <form
                      className={card}
                      onSubmit={(e) => {
                        e.preventDefault();
                        void saveNetworkStat();
                      }}
                    >
                      <p className={labelClass}>
                        {statForm.id ? "Edit stat" : "Add stat"}
                      </p>
                      <div className="mt-6 space-y-4">
                        <FormField
                          label="Stat key"
                          value={statForm.stat_key}
                          onChange={(value) =>
                            setStatForm((prev) => ({ ...prev, stat_key: value }))
                          }
                        />
                        <FormField
                          label="Label"
                          value={statForm.label}
                          onChange={(value) =>
                            setStatForm((prev) => ({ ...prev, label: value }))
                          }
                        />
                        <FormField
                          label="Value"
                          value={statForm.value}
                          onChange={(value) =>
                            setStatForm((prev) => ({ ...prev, value: value }))
                          }
                        />
                        <FormField
                          label="Sort order"
                          type="number"
                          value={String(statForm.sort_order)}
                          onChange={(value) =>
                            setStatForm((prev) => ({
                              ...prev,
                              sort_order: Number(value) || 0,
                            }))
                          }
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={showcaseSaving}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {showcaseSaving ? (
                          <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
                        ) : null}
                        {statForm.id ? "Update Stat" : "Save Stat"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.section>
          ) : null}

          {tab === "fraud" ? (
            <motion.section
              key="fraud"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Detection"
                title="Fraud Radar"
                body={`Bot-view patterns, low engagement ratios, and device fingerprint collisions. ${pendingSubmissionCount} submission${pendingSubmissionCount === 1 ? "" : "s"} awaiting review.`}
              />

              {fraudItems.length === 0 ? (
                <EmptyState message="No active fraud flags." />
              ) : (
                <div className="space-y-6">
                  {fraudItems.map((item) => (
                    <article key={item.id} className={card}>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className={labelClass}>Flagged clip</p>
                          <h3 className="mt-3 text-lg font-medium tracking-tight text-white">
                            {item.clipTitle}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {item.creatorHandle}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-[11px] text-rose-300">
                          <AlertTriangle className="size-3.5" strokeWidth={1.75} />
                          Risk signal
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Metric label="Views" value={formatViews(item.views)} />
                        <Metric
                          label="Engagement ratio"
                          value={`${item.engagementRatio.toFixed(2)}%`}
                        />
                        <Metric label="Device UUID" value={item.deviceUuid} mono />
                        <Metric
                          label="UUID collisions"
                          value={`${item.collisionCount} accounts`}
                        />
                      </div>

                      <p className="mt-5 text-sm text-slate-400">{item.reason}</p>

                      {item.collisionCount > 1 ? (
                        <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                          <Fingerprint className="size-3.5" strokeWidth={1.75} />
                          Device UUID collision warning
                        </div>
                      ) : null}

                      <div className="mt-6 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => freezeAccount(item.id)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/90 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-400"
                        >
                          <ShieldAlert className="size-4" strokeWidth={1.75} />
                          Freeze Account
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissFlag(item.id)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-2.5 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                        >
                          Dismiss Flag
                        </button>
                        <button
                          type="button"
                          onClick={() => requestManualVerification(item.id)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-2.5 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                        >
                          Request Manual Verification
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.section>
          ) : null}

          {tab === "disputes" ? (
            <motion.section
              key="disputes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Ownership"
                title="Page Dispute Desk"
                body="Resolve contested page locks with one-click Unique DB Lock reassignment."
              />

              {disputes.length === 0 ? (
                <EmptyState message="No open page disputes." />
              ) : (
                <div className="space-y-6">
                  {disputes.map((item) => (
                    <article key={item.id} className={card}>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className={labelClass}>
                            {platformLabel(item.platform)} dispute
                          </p>
                          <h3 className="mt-3 text-lg font-medium tracking-tight text-white">
                            {item.pageUrl}
                          </h3>
                          <p className="mt-2 font-mono text-[11px] tracking-wide text-slate-500">
                            Lock key · {item.lockKey}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] px-3 py-1 text-[11px] text-slate-400">
                          <Scale className="size-3.5" strokeWidth={1.75} />
                          Needs override
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl border border-white/[0.06] bg-[#08090D]/50 p-4">
                          <p className={labelClass}>Current owner</p>
                          <p className="mt-2 text-sm text-slate-200">
                            {item.currentOwnerHandle}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-[#6366F1]/25 bg-[#6366F1]/10 p-4">
                          <p className={labelClass}>Claimant</p>
                          <p className="mt-2 text-sm text-slate-100">
                            {item.claimantHandle}
                          </p>
                        </div>
                      </div>

                      <p className="mt-5 text-sm leading-6 text-slate-400">
                        {item.evidenceNote}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => reassignLock(item.id)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#7375F5]"
                        >
                          <Link2 className="size-4" strokeWidth={1.75} />
                          Re-assign Unique Page Lock
                        </button>
                        <button
                          type="button"
                          onClick={() => keepCurrentOwner(item.id)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-2.5 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                        >
                          Keep Current Owner
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-white/[0.08] bg-[#0E111B]/95 px-4 py-2.5 text-xs text-slate-200 shadow-2xl backdrop-blur-xl"
          >
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function LoadingPanel({ label }: { label: string }) {
  return (
    <div className={`${card} flex items-center justify-center gap-3 text-sm text-slate-400`}>
      <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} />
      {label}
    </div>
  );
}

function StatCounter({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <p className="mt-3 text-2xl font-light tracking-tight text-white md:text-3xl">
        {value}
      </p>
    </div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className={labelClass}>{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-medium tracking-tight text-white md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-400">{body}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className={`${card} text-center text-sm text-slate-500`}>{message}</div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full px-3.5 py-1.5 text-[11px] font-mono tracking-[0.14em] uppercase transition",
        active
          ? "bg-[#6366F1] text-white"
          : "border border-white/[0.06] text-slate-400 hover:border-white/15 hover:text-white",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border border-white/[0.06] bg-[#08090D]/60 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-[#6366F1]/50"
      />
    </label>
  );
}

function Metric({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#08090D]/50 p-4">
      <p className={labelClass}>{label}</p>
      <p
        className={[
          "mt-2 text-sm text-slate-200",
          mono ? "font-mono text-xs tracking-wide" : "",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}

function bankCode(bank: BankName | "Other") {
  switch (bank) {
    case "BOC":
      return "7010";
    case "Sampath":
      return "7278";
    case "Commercial":
      return "7056";
    case "HNB":
      return "7083";
    default:
      return "0000";
  }
}

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
