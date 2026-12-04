"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Fingerprint,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import Link from "next/link";
import {
  DashboardAuthLoading,
  DashboardLoginRequired,
  useDashboardAuth,
} from "@/components/auth/DashboardAuthGate";
import { UserProfileHeader } from "@/components/UserProfileHeader";
import { DASHBOARD_LOGIN_MESSAGE } from "@/lib/supabase/auth-session";
import {
  fetchArtistCampaignsWithStats,
  fetchArtistSubmissions,
  fetchMyProfile,
  getAuthedUserId,
  launchSongAndCampaign,
  uploadBankSlip,
} from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/client";
import type {
  CampaignPlatformHandles,
  CampaignTargetPlatform,
  CampaignWithSong,
  DbPackageType,
  DbSubmissionStatus,
  PageRow,
  SubmissionRow,
} from "@/lib/supabase/types";
import {
  dbPlatformToUi,
  formatHandleDisplay,
  netPayoutAmount,
  normalizeArtistMentionHandle,
  normalizeMandatoryHashtags,
  packageCpm,
  PLATFORM_FEE_PERCENTAGE,
  platformFeeAmount,
  unwrapSong,
} from "@/lib/supabase/types";
import {
  CAMPAIGN_TARGET_PLATFORMS,
  campaignPlatformHandlesFromProfile,
  hasPlatformHandle,
  normalizeFacebookUrl,
  normalizeSocialHandle,
  primaryArtistMentionHandle,
} from "@/lib/social/campaign-platforms";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

type ArtistTab = "campaigns" | "launch" | "clips";
type PackageId = DbPackageType;
type FraudStatus = "clean" | "review" | "flagged";
type Platform = "tiktok" | "instagram" | "facebook";

type PackageOption = {
  id: PackageId;
  name: string;
  cpm: number;
  description: string;
};

type Campaign = {
  id: string;
  title: string;
  trackLink: string;
  packageId: PackageId;
  budgetLkr: number;
  spentLkr: number;
  verifiedViews: number;
  submissions: number;
  status: "active" | "paused" | "completed" | "pending_payment";
};

type ClipSubmission = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  creatorHandle: string;
  platform: Platform;
  verifiedViews: number;
  earningsLkr: number;
  fraudStatus: FraudStatus;
  cover: string;
  previewUrl: string;
};

const card =
  "rounded-3xl border border-white/[0.06] bg-[#0E111B]/40 p-8 transition-all duration-300 hover:border-white/15";
const labelClass =
  "text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase";
const inputClass =
  "w-full rounded-2xl border border-white/[0.06] bg-[#08090D]/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#6366F1]/45";

const ARTIST_TABS: readonly { id: ArtistTab; label: string }[] = [
  { id: "campaigns", label: "Active Campaigns" },
  { id: "launch", label: "Launch Track" },
  { id: "clips", label: "Creator Clips Analytics" },
];

const PACKAGES: readonly PackageOption[] = [
  {
    id: "basic",
    name: "Basic",
    cpm: packageCpm("basic"),
    description: "Efficient reach for new releases",
  },
  {
    id: "trending",
    name: "Trending",
    cpm: packageCpm("trending"),
    description: "Balanced growth for chart pushes",
  },
  {
    id: "viral",
    name: "Viral",
    cpm: packageCpm("viral"),
    description: "Premium creator inventory",
  },
];

function packageById(id: PackageId) {
  return PACKAGES.find((item) => item.id === id) ?? PACKAGES[0];
}

function formatLkr(amount: number) {
  return `LKR ${amount.toLocaleString("en-LK", {
    maximumFractionDigits: 0,
  })}`;
}

function formatViews(views: number) {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

function targetViews(budgetLkr: number, cpm: number) {
  if (budgetLkr <= 0 || cpm <= 0) return 0;
  return Math.floor((budgetLkr / cpm) * 1000);
}

function makeCover(label: string): string {
  const safe = label.replace(/[<>&'"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><rect width="720" height="1280" fill="#08090D"/><rect x="40" y="40" width="640" height="1200" rx="32" fill="#0E111B" stroke="#ffffff0f"/><circle cx="360" cy="540" r="78" fill="none" stroke="#6366F122" stroke-width="2"/><circle cx="360" cy="540" r="28" fill="#6366F118"/><text x="360" y="740" text-anchor="middle" fill="#64748B" font-family="ui-monospace,monospace" font-size="22">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SAMPLE_PREVIEW =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

type CampaignWithStats = CampaignWithSong & {
  submission_count: number;
  verified_views: number;
};

function mapCampaignStatus(
  isActive: boolean,
  remainingBudget: number,
  paymentStatus?: string,
): Campaign["status"] {
  if (paymentStatus === "pending_review") return "pending_payment";
  if (
    !isActive &&
    (paymentStatus === "unpaid" || paymentStatus === "pending_review")
  ) {
    return "pending_payment";
  }
  if (isActive) return "active";
  return remainingBudget <= 0 ? "completed" : "paused";
}

function campaignStatusLabel(status: Campaign["status"]) {
  if (status === "pending_payment") return "Pending payment review";
  return status;
}

function mapCampaignToUi(row: CampaignWithStats): Campaign {
  const song = unwrapSong(row.songs);
  const totalBudget = Number(row.total_budget);
  const remainingBudget = Number(row.remaining_budget);

  return {
    id: row.id,
    title: song?.title ?? "Untitled",
    trackLink: song?.snippet_audio_url ?? "",
    packageId: row.package_type,
    budgetLkr: totalBudget,
    spentLkr: totalBudget - remainingBudget,
    verifiedViews: row.verified_views,
    submissions: row.submission_count,
    status: mapCampaignStatus(
      row.is_active,
      remainingBudget,
      row.payment_status,
    ),
  };
}

function submissionFraudStatus(status: DbSubmissionStatus): FraudStatus {
  if (status === "approved") return "clean";
  if (status === "rejected") return "flagged";
  return "review";
}

function mapSubmissionToClip(
  row: SubmissionRow,
  campaignTitle: string,
  cpm: number,
  page: PageRow | undefined,
): ClipSubmission {
  const views = Number(row.verified_views ?? 0);
  const handle = page
    ? formatHandleDisplay(page.platform, page.page_handle)
    : `@creator-${row.creator_id.slice(0, 6)}`;
  const platform = page ? dbPlatformToUi(page.platform) : "tiktok";
  const coverLabel = page?.page_handle ?? row.creator_id.slice(0, 8);

  return {
    id: row.id,
    campaignId: row.campaign_id,
    campaignTitle,
    creatorHandle: handle,
    platform,
    verifiedViews: views,
    earningsLkr: (views * cpm) / 1000,
    fraudStatus: submissionFraudStatus(row.status),
    cover: makeCover(coverLabel),
    previewUrl: SAMPLE_PREVIEW,
  };
}

async function fetchPagesByIds(pageIds: string[]) {
  if (pageIds.length === 0) return [] as PageRow[];
  const supabase = createClient();
  const { data } = await supabase.from("pages").select("*").in("id", pageIds);
  return (data ?? []) as PageRow[];
}

export default function ArtistDashboardPage() {
  const auth = useDashboardAuth(DASHBOARD_LOGIN_MESSAGE);
  const [tab, setTab] = useState<ArtistTab>("campaigns");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [clips, setClips] = useState<ClipSubmission[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [wizardStep, setWizardStep] = useState(1);
  const [title, setTitle] = useState("");
  const [trackLink, setTrackLink] = useState("");
  const [packageId, setPackageId] = useState<PackageId>("trending");
  const [budget, setBudget] = useState("100000");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [slipUrl, setSlipUrl] = useState("");
  const [mandatoryHashtags, setMandatoryHashtags] = useState("#we_reels");
  const [contentGuidelines, setContentGuidelines] = useState("");
  const [targetPlatforms, setTargetPlatforms] = useState<CampaignTargetPlatform[]>([
    "tiktok",
    "instagram",
  ]);
  const [platformHandles, setPlatformHandles] = useState<CampaignPlatformHandles>({});
  const [savedProfileHandles, setSavedProfileHandles] =
    useState<CampaignPlatformHandles>({});

  const loadArtistData = useCallback(async () => {
    if (auth.status !== "authed") return;

    setLoadError(null);
    const [campaignsResult, submissionsResult, profileResult] = await Promise.all([
      fetchArtistCampaignsWithStats(),
      fetchArtistSubmissions(),
      fetchMyProfile(),
    ]);

    if (profileResult.data) {
      const handles = campaignPlatformHandlesFromProfile(profileResult.data);
      setSavedProfileHandles(handles);
    }

    if (campaignsResult.error) {
      const msg = campaignsResult.error.message || "Failed to load campaigns.";
      if (!msg.toLowerCase().includes("auth session missing")) {
        setLoadError(msg);
      }
      setCampaigns([]);
      setClips([]);
      setLoading(false);
      return;
    }

    if (submissionsResult.error) {
      setLoadError(
        submissionsResult.error.message || "Failed to load submissions.",
      );
    }

    const campaignRows = campaignsResult.data ?? [];
    const mappedCampaigns = campaignRows.map(mapCampaignToUi);
    setCampaigns(mappedCampaigns);

    const cpmMap = new Map(
      campaignRows.map((row) => [row.id, Number(row.cpm_rate)]),
    );

    const titleByCampaignId = new Map(
      mappedCampaigns.map((campaign) => [campaign.id, campaign.title]),
    );

    const pageIds = [...new Set((submissionsResult.data ?? []).map((s) => s.page_id))];
    const pages = await fetchPagesByIds(pageIds);
    const pageById = new Map(pages.map((page) => [page.id, page]));

    const mappedClips = (submissionsResult.data ?? []).map((row) =>
      mapSubmissionToClip(
        row,
        titleByCampaignId.get(row.campaign_id) ?? "Unknown campaign",
        cpmMap.get(row.campaign_id) ?? packageCpm("trending"),
        pageById.get(row.page_id),
      ),
    );
    setClips(mappedClips);

    setSelectedCampaignId((prev) => {
      if (prev && mappedCampaigns.some((campaign) => campaign.id === prev)) {
        return prev;
      }
      return mappedCampaigns[0]?.id ?? "";
    });
    setLoading(false);
  }, [auth.status]);

  useEffect(() => {
    if (auth.status === "authed") {
      void loadArtistData();
    } else if (auth.status === "guest") {
      setLoading(false);
    }
  }, [auth.status, loadArtistData]);

  const stats = useMemo(() => {
    const activeCampaigns = campaigns.filter((c) => c.status === "active").length;
    const totalBudget = campaigns.reduce((sum, c) => sum + c.budgetLkr, 0);
    const totalViews = campaigns.reduce((sum, c) => sum + c.verifiedViews, 0);
    const totalSubs = campaigns.reduce((sum, c) => sum + c.submissions, 0);
    const creatorGrossEarnings = clips.reduce(
      (sum, clip) => sum + clip.earningsLkr,
      0,
    );
    const platformRevenue = platformFeeAmount(creatorGrossEarnings);
    const netCreatorPayouts = netPayoutAmount(creatorGrossEarnings);
    return {
      activeCampaigns,
      totalBudget,
      totalViews,
      totalSubs,
      creatorGrossEarnings,
      platformRevenue,
      netCreatorPayouts,
    };
  }, [campaigns, clips]);

  const selectedCampaign =
    campaigns.find((c) => c.id === selectedCampaignId) ?? campaigns[0] ?? null;
  const visibleClips = selectedCampaign
    ? clips.filter((clip) => clip.campaignId === selectedCampaign.id)
    : clips;

  const selectedPackage = packageById(packageId);
  const budgetNumber = Number(budget) || 0;
  const viewsTarget = targetViews(budgetNumber, selectedPackage.cpm);
  const step1Valid =
    title.trim().length > 1 &&
    isValidTrackLink(trackLink) &&
    targetPlatforms.length > 0 &&
    targetPlatforms.every((platform) => hasPlatformHandle(platform, platformHandles)) &&
    targetPlatforms.every((platform) => {
      if (platform !== "facebook") return true;
      const url = platformHandles.facebook?.trim();
      if (!url) return false;
      return Boolean(normalizeFacebookUrl(url) || url);
    });
  const step3Valid = budgetNumber >= 10000;
  const step4Valid =
    paymentReference.trim().length > 3 && Boolean(slipUrl || slipFile);

  function resetWizardPlatformState() {
    setPlatformHandles(savedProfileHandles);
    const withHandles = CAMPAIGN_TARGET_PLATFORMS
      .map((platform) => platform.id)
      .filter((platform) => hasPlatformHandle(platform, savedProfileHandles));
    setTargetPlatforms(
      withHandles.length > 0 ? withHandles : ["tiktok", "instagram"],
    );
  }

  function toggleTargetPlatform(platform: CampaignTargetPlatform) {
    setTargetPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform],
    );
  }

  function updatePlatformHandle(platform: CampaignTargetPlatform, value: string) {
    setPlatformHandles((prev) => ({ ...prev, [platform]: value }));
  }

  function resetWizard() {
    setWizardStep(1);
    setTitle("");
    setTrackLink("");
    setPackageId("trending");
    setBudget("100000");
    setPaymentReference("");
    setSlipFile(null);
    if (slipPreview?.startsWith("blob:")) URL.revokeObjectURL(slipPreview);
    setSlipPreview(null);
    setSlipUrl("");
    setMandatoryHashtags("#we_reels");
    setContentGuidelines("");
    resetWizardPlatformState();
  }

  function handleSlipChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "application/pdf" ||
      /\.(jpe?g|png|pdf)$/i.test(file.name);
    if (!allowed) {
      setLaunchError("Upload a JPG, PNG, or PDF bank slip.");
      return;
    }

    setLaunchError(null);
    setSlipFile(file);
    setSlipUrl("");
    if (slipPreview?.startsWith("blob:")) URL.revokeObjectURL(slipPreview);
    if (file.type.startsWith("image/")) {
      setSlipPreview(URL.createObjectURL(file));
    } else {
      setSlipPreview(null);
    }
  }

  function openLaunch() {
    resetWizard();
    setLaunchError(null);
    setTab("launch");
  }

  async function handleLaunch(event: FormEvent) {
    event.preventDefault();
    if (!step1Valid || !step3Valid || !step4Valid || launching) return;

    setLaunching(true);
    setLaunchError(null);

    const { userId } = await getAuthedUserId();
    if (!userId) {
      setLaunchError("You must be signed in to launch.");
      setLaunching(false);
      return;
    }

    let bankSlipUrl = slipUrl;
    if (slipFile && !bankSlipUrl) {
      const upload = await uploadBankSlip(slipFile, userId);
      if (upload.error || !upload.slipUrl) {
        setLaunchError(upload.error?.message || "Failed to upload bank slip.");
        setLaunching(false);
        return;
      }
      bankSlipUrl = upload.slipUrl;
      setSlipUrl(bankSlipUrl);
    }

    const platformHandlesPayload: CampaignPlatformHandles = {};
    for (const platform of targetPlatforms) {
      if (platform === "tiktok" && platformHandles.tiktok?.trim()) {
        platformHandlesPayload.tiktok =
          normalizeArtistMentionHandle(platformHandles.tiktok) ??
          `@${normalizeSocialHandle(platformHandles.tiktok)}`;
      }
      if (platform === "instagram" && platformHandles.instagram?.trim()) {
        const clean = normalizeSocialHandle(platformHandles.instagram);
        platformHandlesPayload.instagram = clean ? `@${clean}` : null;
      }
      if (platform === "facebook" && platformHandles.facebook?.trim()) {
        const url = normalizeFacebookUrl(platformHandles.facebook);
        platformHandlesPayload.facebook = url || platformHandles.facebook.trim();
      }
    }

    const { data, error } = await launchSongAndCampaign({
      title: title.trim(),
      trackLink: trackLink.trim(),
      packageType: packageId,
      budgetLkr: budgetNumber,
      paymentReference: paymentReference.trim(),
      bankSlipUrl,
      mandatoryHashtags: normalizeMandatoryHashtags(mandatoryHashtags),
      artistMentionHandle: primaryArtistMentionHandle(
        targetPlatforms,
        platformHandlesPayload,
      ),
      contentGuidelines: contentGuidelines.trim() || null,
      targetPlatforms,
      platformHandles: platformHandlesPayload,
    });

    if (error || !data) {
      setLaunchError(error?.message || "Failed to launch campaign.");
      setLaunching(false);
      return;
    }

    // Broadcast new-campaign WhatsApp alerts once the campaign is live.
    if (data.campaign.is_active) {
      try {
        await fetch("/api/campaigns/notify-creators", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            songTitle: data.song.title,
            cpmRate: Number(data.campaign.cpm_rate),
          }),
        });
      } catch {
        // Non-blocking — campaign launch already succeeded.
      }
    }

    await loadArtistData();
    setSelectedCampaignId(data.campaign.id);
    resetWizard();
    setLaunching(false);
    setTab("campaigns");
  }

  function downloadLabelReport() {
    const reportDate = new Date().toISOString().slice(0, 10);
    const lines = [
      "WE REELS — Official Label Campaign Report",
      `Generated: ${reportDate}`,
      "",
      "Overview",
      `Active Campaigns: ${stats.activeCampaigns}`,
      `Total Budget Invested: ${formatLkr(stats.totalBudget)}`,
      `Total Verified Views: ${stats.totalViews.toLocaleString("en-LK")}`,
      `Total Clip Submissions: ${stats.totalSubs}`,
      `Creator Gross Earnings: ${formatLkr(stats.creatorGrossEarnings)}`,
      `Platform Fee (${PLATFORM_FEE_PERCENTAGE}%): ${formatLkr(stats.platformRevenue)}`,
      `Net Creator Payouts: ${formatLkr(stats.netCreatorPayouts)}`,
      "",
      "Campaigns",
      ...campaigns.flatMap((campaign) => {
        const pack = packageById(campaign.packageId);
        return [
          `- ${campaign.title}`,
          `  Package: ${pack.name} (${formatLkr(pack.cpm)} / 1K Views)`,
          `  Budget: ${formatLkr(campaign.budgetLkr)} | Spent: ${formatLkr(campaign.spentLkr)}`,
          `  Verified Views: ${campaign.verifiedViews.toLocaleString("en-LK")}`,
          `  Submissions: ${campaign.submissions}`,
          "",
        ];
      }),
      "Clip Performance Snapshot",
      ...clips.map(
        (clip) =>
          `- ${clip.creatorHandle} | ${clip.campaignTitle} | ${clip.verifiedViews} views | Gross ${formatLkr(clip.earningsLkr)} | Net ${formatLkr(netPayoutAmount(clip.earningsLkr))} | Fee ${formatLkr(platformFeeAmount(clip.earningsLkr))} | ${clip.fraudStatus}`,
      ),
      "",
      "Fingerprint Engine: ACRCloud Copyright Auto-Scan",
      "Confidential — for label / rights-holder use only.",
    ];

    const blob = new Blob([buildSimplePdf(lines)], {
      type: "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `we-reels-label-report-${reportDate}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (auth.status === "loading") {
    return <DashboardAuthLoading label="Loading artist studio…" />;
  }

  if (auth.status === "guest") {
    return (
      <DashboardLoginRequired
        loginHref={auth.loginHref}
        message={auth.message}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#08090D] text-white">
      {/* Top bar */}
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-sm font-medium tracking-[0.18em]">
                WE REELS
              </Link>
              <span className="hidden h-4 w-px bg-white/10 sm:block" />
              <span className="hidden text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase sm:inline">
                Music Studio
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={downloadLabelReport}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-[#0E111B]/40 px-3.5 py-2 text-xs text-slate-300 transition hover:border-white/15 hover:text-white"
              >
                <FileText className="size-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Export PDF Label Report</span>
              </button>
              <button
                type="button"
                onClick={openLaunch}
                className="inline-flex items-center gap-2 rounded-full bg-[#6366F1] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#7375F5]"
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
                Launch Campaign
              </button>
              <UserProfileHeader />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 md:gap-8">
            <StatCounter label="Active campaigns" value={String(stats.activeCampaigns)} />
            <StatCounter label="Verified views" value={formatViews(stats.totalViews)} />
            <StatCounter label="Budget invested" value={formatLkr(stats.totalBudget)} />
            <StatCounter
              label="Creator gross earnings"
              value={formatLkr(stats.creatorGrossEarnings)}
            />
            <StatCounter
              label={`Platform fee retained (${PLATFORM_FEE_PERCENTAGE}%)`}
              value={formatLkr(stats.platformRevenue)}
            />
          </div>
        </div>
      </header>

      {loadError ? (
        <div className="mx-auto max-w-6xl px-6 pt-6 md:px-8">
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {loadError}
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8 md:px-8 md:py-12">
        <div className="flex justify-center">
          <nav
            className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/[0.06] bg-[#0E111B]/40 p-1.5 backdrop-blur-xl"
            aria-label="Artist studio tabs"
          >
            {ARTIST_TABS.map((item) => {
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
          {tab === "campaigns" ? (
            <motion.section
              key="campaigns"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Monitor"
                title="Active Campaigns"
                body="Track budget consumption and verified creator reach across live promotions."
              />

              {loading ? (
                <div className="grid gap-8 md:grid-cols-2 md:gap-10 xl:grid-cols-3">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className={`${card} h-72 animate-pulse border-white/[0.04] bg-[#0E111B]/20`}
                    />
                  ))}
                </div>
              ) : campaigns.length === 0 ? (
                <div className={`${card} text-center`}>
                  <p className="text-sm text-slate-400">
                    No campaigns yet. Launch your first track to start promoting.
                  </p>
                  <button
                    type="button"
                    onClick={openLaunch}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#6366F1] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#7375F5]"
                  >
                    <Plus className="size-3.5" strokeWidth={1.75} />
                    Launch Campaign
                  </button>
                </div>
              ) : (
              <div className="grid gap-8 md:grid-cols-2 md:gap-10 xl:grid-cols-3">
                {campaigns.map((campaign) => {
                  const pack = packageById(campaign.packageId);
                  const budgetProgress = Math.min(
                    100,
                    (campaign.spentLkr / campaign.budgetLkr) * 100,
                  );
                  const viewProgress = Math.min(
                    100,
                    (campaign.verifiedViews /
                      Math.max(targetViews(campaign.budgetLkr, pack.cpm), 1)) *
                      100,
                  );
                  const selected = campaign.id === selectedCampaignId;

                  return (
                    <button
                      key={campaign.id}
                      type="button"
                      onClick={() => setSelectedCampaignId(campaign.id)}
                      className={[
                        card,
                        "text-left",
                        selected ? "border-[#6366F1]/35" : "",
                      ].join(" ")}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CampaignStatusBadge status={campaign.status} />
                          <h3 className="mt-3 text-xl font-medium tracking-tight text-white">
                            {campaign.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {pack.name} · {formatLkr(pack.cpm)} / 1K
                          </p>
                        </div>
                      </div>

                      <div className="mt-10 space-y-6">
                        <ProgressRow
                          label="Views"
                          value={`${formatViews(campaign.verifiedViews)} / ${formatViews(targetViews(campaign.budgetLkr, pack.cpm))}`}
                          percent={viewProgress}
                        />
                        <ProgressRow
                          label="Budget"
                          value={`${formatLkr(campaign.spentLkr)} / ${formatLkr(campaign.budgetLkr)}`}
                          percent={budgetProgress}
                        />
                      </div>

                      <div className="mt-8 flex items-center justify-between text-xs text-slate-500">
                        <span>{campaign.submissions} clips</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Fingerprint
                            className="size-3.5 text-[#6366F1]"
                            strokeWidth={1.75}
                          />
                          ACRCloud
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </motion.section>
          ) : null}

          {tab === "launch" ? (
            <motion.section
              key="launch"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Create"
                title="Launch Track"
                body="Four-step campaign setup: audio, package, budget, then bank transfer payment."
              />

              <div className={`${card} mx-auto max-w-3xl`}>
                <div className="mb-10 flex flex-wrap gap-2">
                  {[
                    { step: 1, label: "Audio" },
                    { step: 2, label: "Package" },
                    { step: 3, label: "Budget" },
                    { step: 4, label: "Payment" },
                  ].map((item) => {
                    const active = wizardStep === item.step;
                    const done = wizardStep > item.step;
                    return (
                      <div
                        key={item.step}
                        className={[
                          "rounded-full px-3.5 py-1.5 text-[10px] font-mono tracking-[0.16em] uppercase transition",
                          active
                            ? "bg-[#6366F1] text-white"
                            : done
                              ? "border border-white/10 text-slate-300"
                              : "border border-white/[0.06] text-slate-500",
                        ].join(" ")}
                      >
                        0{item.step} · {item.label}
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleLaunch} className="space-y-10">
                  {launchError ? (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                      {launchError}
                    </div>
                  ) : null}

                  <AnimatePresence mode="wait">
                    {wizardStep === 1 ? (
                      <motion.div
                        key="step-1"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-6"
                      >
                        <p className={labelClass}>Step 01 · Audio upload / stream link</p>
                        <div>
                          <label htmlFor="song-title" className="mb-2 block text-xs text-slate-400">
                            Campaign / song title
                          </label>
                          <input
                            id="song-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Sihina Ahase"
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="song-link" className="mb-2 block text-xs text-slate-400">
                            Stream link (Spotify / TikTok / YouTube)
                          </label>
                          <input
                            id="song-link"
                            type="url"
                            value={trackLink}
                            onChange={(e) => setTrackLink(e.target.value)}
                            placeholder="https://open.spotify.com/track/..."
                            className={inputClass}
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="mandatory-hashtags"
                            className="mb-2 block text-xs text-slate-400"
                          >
                            Mandatory hashtags (comma-separated)
                          </label>
                          <input
                            id="mandatory-hashtags"
                            value={mandatoryHashtags}
                            onChange={(e) => setMandatoryHashtags(e.target.value)}
                            placeholder="#we_reels, #your_song"
                            className={inputClass}
                          />
                          <p className="mt-2 text-xs text-slate-500">
                            #we_reels is always required. Add campaign-specific tags
                            creators must include in every reel.
                          </p>
                        </div>
                        <div>
                          <p className="mb-3 text-xs text-slate-400">
                            Target platforms for creator tags
                          </p>
                          <div className="grid gap-3 sm:grid-cols-3">
                            {CAMPAIGN_TARGET_PLATFORMS.map((platform) => {
                              const selected = targetPlatforms.includes(platform.id);
                              return (
                                <button
                                  key={platform.id}
                                  type="button"
                                  onClick={() => toggleTargetPlatform(platform.id)}
                                  className={[
                                    "rounded-2xl border px-4 py-3 text-left transition",
                                    selected
                                      ? "border-[#6366F1]/45 bg-[#6366F1]/10 text-white"
                                      : "border-white/[0.06] bg-black/20 text-slate-400 hover:border-white/15",
                                  ].join(" ")}
                                >
                                  <p className="text-sm font-medium">{platform.label}</p>
                                  <p className="mt-1 text-[10px] font-mono tracking-[0.14em] uppercase text-slate-500">
                                    {selected ? "Selected" : "Not selected"}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                          <p className="mt-2 text-xs text-slate-500">
                            Select where creators must tag you. Handles load from your
                            artist profile — edit below if needed.
                          </p>
                        </div>
                        {targetPlatforms.length > 0 ? (
                          <div className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#08090D]/50 px-4 py-4">
                            <p className="text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase">
                              Platform handles for this campaign
                            </p>
                            {targetPlatforms.map((platformId) => {
                              const meta = CAMPAIGN_TARGET_PLATFORMS.find(
                                (item) => item.id === platformId,
                              );
                              if (!meta) return null;
                              const value = platformHandles[platformId] ?? "";
                              const valid =
                                platformId === "facebook"
                                  ? Boolean(
                                      value.trim() &&
                                        (normalizeFacebookUrl(value) || value.trim()),
                                    )
                                  : Boolean(value.trim());
                              return (
                                <div key={platformId}>
                                  <label
                                    htmlFor={`platform-${platformId}`}
                                    className="mb-2 block text-xs text-slate-400"
                                  >
                                    {meta.handleLabel}
                                  </label>
                                  <input
                                    id={`platform-${platformId}`}
                                    type={meta.isUrl ? "url" : "text"}
                                    value={value}
                                    onChange={(e) =>
                                      updatePlatformHandle(platformId, e.target.value)
                                    }
                                    placeholder={meta.placeholder}
                                    className={[
                                      inputClass,
                                      value.trim()
                                        ? valid
                                          ? "border-emerald-400/40 focus:border-emerald-400/50"
                                          : "border-rose-400/40 focus:border-rose-400/50"
                                        : "",
                                    ].join(" ")}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-rose-300">
                            Select at least one platform for creator tags.
                          </p>
                        )}
                        <div>
                          <label
                            htmlFor="content-guidelines"
                            className="mb-2 block text-xs text-slate-400"
                          >
                            Custom content guidelines or restrictions
                          </label>
                          <textarea
                            id="content-guidelines"
                            value={contentGuidelines}
                            onChange={(e) => setContentGuidelines(e.target.value)}
                            placeholder="e.g. No explicit lyrics, family-friendly visuals only…"
                            rows={4}
                            className={inputClass}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.06] px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Fingerprint
                              className="size-4 text-[#6366F1]"
                              strokeWidth={1.75}
                            />
                            <div>
                              <p className="text-sm font-medium tracking-tight text-white">
                                ACRCloud audio scan
                              </p>
                              <p className="text-xs text-slate-500">
                                Copyright auto-scan status
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] px-2.5 py-1 text-[11px] text-slate-300">
                            <CheckCircle2
                              className="size-3.5 text-[#6366F1]"
                              strokeWidth={1.75}
                            />
                            Ready
                          </span>
                        </div>
                      </motion.div>
                    ) : null}

                    {wizardStep === 2 ? (
                      <motion.div
                        key="step-2"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-6"
                      >
                        <p className={labelClass}>Step 02 · Fixed CPM packages</p>
                        <div className="grid gap-4 sm:grid-cols-3">
                          {PACKAGES.map((pack) => {
                            const selected = packageId === pack.id;
                            return (
                              <button
                                key={pack.id}
                                type="button"
                                onClick={() => setPackageId(pack.id)}
                                className={[
                                  "flex h-full min-h-[168px] flex-col justify-between rounded-3xl border p-5 text-left transition-all duration-300",
                                  selected
                                    ? "border-[#6366F1]/40 bg-[#6366F1]/10"
                                    : "border-white/[0.06] hover:border-white/15",
                                ].join(" ")}
                              >
                                <div>
                                  <p className={labelClass}>{pack.name}</p>
                                  <p className="mt-4 text-2xl font-light tracking-tight text-white">
                                    {formatLkr(pack.cpm)}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    / 1K Views
                                  </p>
                                </div>
                                <p className="mt-6 text-xs leading-5 text-slate-400">
                                  {pack.description}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    ) : null}

                    {wizardStep === 3 ? (
                      <motion.div
                        key="step-3"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-6"
                      >
                        <p className={labelClass}>Step 03 · Budget pool allocation</p>
                        <div>
                          <label htmlFor="budget" className="mb-2 block text-xs text-slate-400">
                            Total campaign budget (LKR)
                          </label>
                          <input
                            id="budget"
                            type="number"
                            min={10000}
                            step={1000}
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            className={inputClass}
                            required
                          />
                        </div>
                        <div className="rounded-3xl border border-white/[0.06] bg-[#08090D]/50 p-6">
                          <p className={labelClass}>Instant target views</p>
                          <p className="mt-4 text-4xl font-light tracking-tight text-white">
                            {formatViews(viewsTarget)}
                          </p>
                          <p className="mt-2 text-sm text-slate-500">
                            {formatLkr(selectedPackage.cpm)} CPM ×{" "}
                            {formatLkr(budgetNumber)} pool
                          </p>
                          <p className="mt-4 text-xs leading-5 text-slate-500">
                            Creator payouts from this pool carry a{" "}
                            {PLATFORM_FEE_PERCENTAGE}% platform processing fee at
                            withdrawal. Artists are billed the full campaign
                            budget.
                          </p>
                        </div>
                      </motion.div>
                    ) : null}

                    {wizardStep === 4 ? (
                      <motion.div
                        key="step-4"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="space-y-6"
                      >
                        <p className={labelClass}>Step 04 · Bank transfer & slip upload</p>

                        <div className="rounded-3xl border border-white/[0.06] bg-[#08090D]/50 p-6">
                          <p className={labelClass}>Transfer to WE REELS</p>
                          <div className="mt-4 space-y-2 text-sm text-slate-300">
                            <p>
                              <span className="text-slate-500">Bank</span> · Bank of Ceylon
                            </p>
                            <p>
                              <span className="text-slate-500">Account name</span> · WE REELS
                              (Pvt) Ltd
                            </p>
                            <p>
                              <span className="text-slate-500">Account no.</span> ·{" "}
                              <span className="font-mono tracking-wide">0078123456</span>
                            </p>
                            <p>
                              <span className="text-slate-500">Branch</span> · Colombo
                            </p>
                          </div>
                          <p className="mt-4 text-xs text-slate-500">
                            Sampath Bank alternative available on request — contact support
                            before transfer.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="payment-reference"
                            className="mb-2 block text-xs text-slate-400"
                          >
                            Payment reference / transaction ID
                          </label>
                          <input
                            id="payment-reference"
                            value={paymentReference}
                            onChange={(e) => setPaymentReference(e.target.value)}
                            placeholder="e.g. BOC-20260723-001234"
                            className={inputClass}
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="bank-slip"
                            className="mb-2 block text-xs text-slate-400"
                          >
                            Bank slip (JPG, PNG, or PDF)
                          </label>
                          <label
                            htmlFor="bank-slip"
                            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/[0.08] bg-[#08090D]/50 px-6 py-10 transition hover:border-[#6366F1]/35"
                          >
                            <Upload className="size-5 text-[#6366F1]" strokeWidth={1.75} />
                            <span className="text-sm text-slate-300">
                              {slipFile ? slipFile.name : "Click to upload bank slip"}
                            </span>
                            <span className="text-xs text-slate-500">
                              Max recommended 10 MB · JPG, PNG, PDF
                            </span>
                            <input
                              id="bank-slip"
                              type="file"
                              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                              onChange={handleSlipChange}
                              className="sr-only"
                            />
                          </label>

                          {slipPreview ? (
                            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.06]">
                              <img
                                src={slipPreview}
                                alt="Bank slip preview"
                                className="max-h-64 w-full object-contain bg-[#08090D]"
                              />
                            </div>
                          ) : slipFile?.type === "application/pdf" ? (
                            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.06] px-4 py-3">
                              <FileText className="size-4 text-[#6366F1]" strokeWidth={1.75} />
                              <span className="text-sm text-slate-300">{slipFile.name}</span>
                            </div>
                          ) : null}
                        </div>

                        <p className="text-xs leading-5 text-slate-500">
                          Your campaign will activate after our team reviews and approves
                          your bank slip. You&apos;ll see it listed as pending until then.
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-8">
                    <button
                      type="button"
                      onClick={() => setWizardStep((prev) => Math.max(1, prev - 1))}
                      disabled={wizardStep === 1}
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.06] px-4 py-3 text-sm text-slate-400 transition hover:border-white/15 hover:text-white disabled:opacity-40"
                    >
                      <ArrowLeft className="size-4" strokeWidth={1.75} />
                      Back
                    </button>

                    {wizardStep < 4 ? (
                      <button
                        type="button"
                        onClick={() => setWizardStep((prev) => Math.min(4, prev + 1))}
                        disabled={
                          wizardStep === 1
                            ? !step1Valid
                            : wizardStep === 3
                              ? !step3Valid
                              : false
                        }
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Continue
                        <ArrowRight className="size-4" strokeWidth={1.75} />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={
                          !step1Valid || !step3Valid || !step4Valid || launching
                        }
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="size-4" strokeWidth={1.75} />
                        {launching ? "Submitting…" : "Submit for Review"}
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </motion.section>
          ) : null}

          {tab === "clips" ? (
            <motion.section
              key="clips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionIntro
                  eyebrow="Analytics"
                  title="Creator Clips"
                  body="Hover any 9:16 card for an instant silent preview. Zero chrome, zero lag."
                />
                {selectedCampaign ? (
                  <p className="text-sm text-slate-500">
                    Filtered · {selectedCampaign.title}
                  </p>
                ) : null}
              </div>

              {loading ? (
                <div className="grid gap-8 sm:grid-cols-2 md:gap-10 lg:grid-cols-3">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="aspect-[9/16] animate-pulse rounded-3xl border border-white/[0.04] bg-[#0E111B]/20"
                    />
                  ))}
                </div>
              ) : visibleClips.length === 0 ? (
                <div className={`${card} text-center`}>
                  <p className="text-sm text-slate-400">
                    No creator clips yet. Submissions will appear here once
                    creators join your campaigns.
                  </p>
                </div>
              ) : (
              <div className="grid gap-8 sm:grid-cols-2 md:gap-10 lg:grid-cols-3">
                {visibleClips.map((clip) => (
                  <ClipCard key={clip.id} clip={clip} />
                ))}
              </div>
              )}

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={downloadLabelReport}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] px-4 py-2.5 text-xs text-slate-300 transition hover:border-white/15 hover:text-white"
                >
                  <Download className="size-3.5" strokeWidth={1.75} />
                  Export PDF Label Report
                </button>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}

function StatCounter({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <p className="mt-3 text-3xl font-light tracking-tight text-white md:text-4xl">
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

function CampaignStatusBadge({ status }: { status: Campaign["status"] }) {
  if (status === "pending_payment") {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-mono tracking-[0.16em] text-amber-200 uppercase">
        {campaignStatusLabel(status)}
      </span>
    );
  }

  return <p className={labelClass}>{campaignStatusLabel(status)}</p>;
}

function ProgressRow({
  label,
  value,
  percent,
}: {
  label: string;
  value: string;
  percent: number;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
        <span>{label}</span>
        <span className="text-slate-400">{value}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-[#6366F1]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function ClipCard({ clip }: { clip: ClipSubmission }) {
  const [hovering, setHovering] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.load();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (hovering) {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise) {
        void playPromise.catch(() => undefined);
      }
      return;
    }

    video.pause();
    if (video.currentTime > 0.05) {
      video.currentTime = 0;
    }
  }, [hovering]);

  return (
    <article
      className="group overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0E111B]/40 transition-all duration-300 hover:border-white/15"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <div className="relative aspect-[9/16] overflow-hidden bg-[#08090D]">
        <img
          src={clip.cover}
          alt=""
          className={[
            "absolute inset-0 size-full object-cover transition-opacity duration-200",
            hovering ? "opacity-0" : "opacity-100",
          ].join(" ")}
        />
        <video
          ref={videoRef}
          src={clip.previewUrl}
          muted
          loop
          playsInline
          preload="auto"
          className={[
            "absolute inset-0 size-full object-cover transition-opacity duration-200",
            hovering ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/60 to-transparent p-5 pt-20">
          <p className="text-sm font-medium tracking-tight text-white">
            {clip.creatorHandle}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {platformLabel(clip.platform)} · {clip.campaignTitle}
          </p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className={labelClass}>Views</p>
            <p className="mt-2 text-sm text-slate-200">
              {formatViews(clip.verifiedViews)}
            </p>
          </div>
          <div>
            <p className={labelClass}>Gross earnings</p>
            <p className="mt-2 text-sm text-slate-200">
              {formatLkr(clip.earningsLkr)}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Net {formatLkr(netPayoutAmount(clip.earningsLkr))} after{" "}
              {PLATFORM_FEE_PERCENTAGE}% fee
            </p>
          </div>
        </div>
        <FraudBadge status={clip.fraudStatus} />
      </div>
    </article>
  );
}

function FraudBadge({ status }: { status: FraudStatus }) {
  if (status === "clean") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
        <ShieldCheck className="size-3.5 text-[#6366F1]" strokeWidth={1.75} />
        Fraud check clear
      </span>
    );
  }
  if (status === "review") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
        <ShieldAlert className="size-3.5" strokeWidth={1.75} />
        Under review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-rose-300/80">
      <ShieldAlert className="size-3.5" strokeWidth={1.75} />
      Flagged for fraud
    </span>
  );
}

function platformLabel(platform: Platform) {
  if (platform === "instagram") return "Instagram Reels";
  if (platform === "facebook") return "Facebook Reels";
  return "TikTok";
}

function isValidTrackLink(value: string) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname.replace(/^www\./, "");
    return (
      host.includes("spotify.com") ||
      host.includes("tiktok.com") ||
      host.includes("youtube.com") ||
      host.includes("youtu.be")
    );
  } catch {
    return false;
  }
}

function buildSimplePdf(lines: string[]) {
  const escaped = lines.map((line) =>
    line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)"),
  );
  const contentLines = [
    "BT",
    "/F1 10 Tf",
    "50 780 Td",
    "14 TL",
    ...escaped.flatMap((line, index) =>
      index === 0 ? [`(${line}) Tj`] : ["T*", `(${line}) Tj`],
    ),
    "ET",
  ];
  const stream = contentLines.join("\n");
  const objects = [
    "1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj",
    "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj",
    "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj",
    `4 0 obj<< /Length ${stream.length} >>stream\n${stream}\nendstream endobj`,
    "5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(pdf.length);
    pdf += `${object}\n`;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefStart}\n%%EOF`;
  return pdf;
}
