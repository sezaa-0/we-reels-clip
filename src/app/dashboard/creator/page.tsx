"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock3,
  Copy,
  ImagePlus,
  Lock,
  Pause,
  Play,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  DashboardAuthLoading,
  DashboardLoginRequired,
  useDashboardAuth,
} from "@/components/auth/DashboardAuthGate";
import { UserProfileHeader } from "@/components/UserProfileHeader";
import { ReelLinkPreviewCard } from "@/components/social/ReelLinkPreviewCard";
import { DASHBOARD_LOGIN_MESSAGE } from "@/lib/supabase/auth-session";
import type { ReelPreviewMeta } from "@/lib/social/reel-preview";
import {
  CAMPAIGN_TARGET_PLATFORMS,
  formatPlatformMention,
  getMentionForCreatorPlatform,
  parseCampaignPlatformHandles,
  parseTargetPlatforms,
  primaryArtistMentionHandle,
} from "@/lib/social/campaign-platforms";
import {
  fetchActiveCampaignsWithSongs,
  fetchMyPages,
  fetchMySubmissions,
  getAuthedUserId,
  insertClipSubmission,
  insertPage,
  submitPageProof,
  uploadPageProof,
} from "@/lib/supabase/queries";
import type {
  CampaignPlatformHandles,
  CampaignTargetPlatform,
  CampaignWithSong,
  PageRow,
  SubmittedClipRow,
} from "@/lib/supabase/types";
import {
  dbPlatformToUi,
  pageHasProof,
  uiPlatformToDb,
  unwrapSong,
} from "@/lib/supabase/types";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";

const PAYOUT_THRESHOLD = 2500;
const PLATFORM_FEE_PERCENTAGE = 10;
const AVAILABLE_BALANCE = 1850;
const PENDING_HOLD = 1200;
const GROSS_EARNINGS = AVAILABLE_BALANCE;

function platformFeeAmount(grossLkr: number) {
  return (grossLkr * PLATFORM_FEE_PERCENTAGE) / 100;
}

function netPayableAmount(grossLkr: number) {
  return grossLkr - platformFeeAmount(grossLkr);
}

const ACTIVE_PAGE_STORAGE_KEY = "we-reels-active-page-id";

const card =
  "rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 p-7 backdrop-blur-xl transition-all duration-300 hover:border-white/15 md:p-8";
const labelClass =
  "text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase";
const inputClass =
  "w-full rounded-2xl border border-white/[0.07] bg-[#08090D]/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#6366F1]/45";

type CreatorTab = "campaigns" | "verify" | "wallet" | "history";
type Platform = "tiktok" | "instagram" | "facebook";
type CreatorPlatform = "instagram" | "tiktok" | "facebook";
type VerificationStatus = "unverified" | "pending_approval" | "verified";
type HoldStatus = "available" | "holding" | "pending_review" | "rejected";
type CpmRate = 150 | 250 | 400;

type LinkedPage = {
  id: string;
  platform: CreatorPlatform;
  handle: string;
  bioCode: string;
  status: VerificationStatus;
};

type Campaign = {
  id: string;
  title: string;
  artist: string;
  cpm: CpmRate;
  platform: Platform;
  duration: string;
  audio: string;
  waveSeed: number;
  mandatoryHashtags: string[];
  artistMentionHandle: string | null;
  targetPlatforms: CampaignTargetPlatform[];
  platformHandles: CampaignPlatformHandles;
  contentGuidelines: string | null;
};

type Submission = {
  id: string;
  campaignTitle: string;
  platform: Platform;
  pageHandle: string;
  url: string;
  views: number;
  earningsLkr: number;
  holdStatus: HoldStatus;
  holdDaysLeft: number;
};

const CREATOR_TABS: readonly { id: CreatorTab; label: string }[] = [
  { id: "campaigns", label: "Campaigns" },
  { id: "verify", label: "Verification & Pages" },
  { id: "wallet", label: "Payouts & Bank" },
  { id: "history", label: "My Submissions" },
];

const CREATOR_PLATFORMS: readonly {
  id: CreatorPlatform;
  label: string;
  handleLabel: string;
  placeholder: string;
}[] = [
  {
    id: "instagram",
    label: "Instagram Reels",
    handleLabel: "Instagram username",
    placeholder: "@your_handle",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handleLabel: "TikTok username",
    placeholder: "@your_handle",
  },
  {
    id: "facebook",
    label: "Facebook Reels",
    handleLabel: "Facebook page name / ID",
    placeholder: "your_page_id",
  },
];

function generateBioCode() {
  return `VERIFY-${Math.floor(1000 + Math.random() * 9000)}`;
}

function normalizeHandle(value: string) {
  return value.trim().replace(/^@+/, "");
}

function formatHandle(platform: CreatorPlatform, handle: string) {
  const clean = normalizeHandle(handle);
  return platform === "facebook" ? clean : `@${clean}`;
}

function pageLockKey(platform: CreatorPlatform, handle: string) {
  return `${platform}:${normalizeHandle(handle).toLowerCase()}`;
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
  if (platform === "facebook") return "Facebook Reels";
  if (platform === "instagram") return "Instagram Reels";
  return "TikTok";
}

function persistActivePageId(pageId: string) {
  try {
    window.localStorage.setItem(ACTIVE_PAGE_STORAGE_KEY, pageId);
  } catch {
    // Ignore.
  }
}

function supabaseErrorMessage(error: unknown) {
  if (!error) return "Something went wrong. Please try again.";
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "Something went wrong. Please try again.";
}

function pageRowToLinkedPage(row: PageRow): LinkedPage {
  return {
    id: row.id,
    platform: dbPlatformToUi(row.platform),
    handle: normalizeHandle(row.page_handle),
    bioCode: row.bio_verification_code,
    status: row.is_verified
      ? "verified"
      : pageHasProof(row)
        ? "pending_approval"
        : "unverified",
  };
}

function waveSeedFromId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  return hash / 100 + 1;
}

function campaignRowToCampaign(row: CampaignWithSong): Campaign | null {
  const song = unwrapSong(row.songs);
  if (!song) return null;
  const cpm = Number(row.cpm_rate);
  const cpmRate: CpmRate =
    cpm === 150 || cpm === 250 || cpm === 400 ? cpm : 250;
  const targetPlatforms = parseTargetPlatforms(row.target_platforms);
  const platformHandles = parseCampaignPlatformHandles(row.platform_handles);
  return {
    id: row.id,
    title: song.title,
    artist: song.genre || "Artist",
    cpm: cpmRate,
    platform: "tiktok",
    duration: "0:30",
    audio: song.snippet_audio_url,
    waveSeed: waveSeedFromId(row.id),
    mandatoryHashtags:
      row.mandatory_hashtags?.length
        ? row.mandatory_hashtags
        : ["#we_reels"],
    artistMentionHandle:
      row.artist_mention_handle ??
      primaryArtistMentionHandle(targetPlatforms, platformHandles),
    targetPlatforms,
    platformHandles,
    contentGuidelines: row.content_guidelines ?? null,
  };
}

function submissionRowToSubmission(
  row: SubmittedClipRow,
  pages: LinkedPage[],
  campaigns: CampaignWithSong[],
): Submission {
  const page = pages.find((item) => item.id === (row.page_id ?? ""));
  const campaign = campaigns.find((item) => item.id === row.campaign_id);
  const song = campaign ? unwrapSong(campaign.songs) : null;
  const cpm = campaign ? Number(campaign.cpm_rate) : 0;
  const views = Number(row.verified_views ?? 0);
  const earningsLkr = (views / 1000) * cpm;
  const holdStatus: HoldStatus =
    row.status === "approved"
      ? "available"
      : row.status === "rejected"
        ? "rejected"
        : row.status === "pending_approval"
          ? "pending_review"
          : "holding";

  return {
    id: row.id,
    campaignTitle: song?.title ?? "Campaign",
    platform: page?.platform ?? "tiktok",
    pageHandle: page
      ? formatHandle(page.platform, page.handle)
      : "Unknown page",
    url: row.video_url,
    views,
    earningsLkr,
    holdStatus,
    holdDaysLeft:
      row.status === "approved" || row.status === "rejected" ? 0 : 5,
  };
}

function waveHeights(seed: number, count = 48) {
  const heights: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const n =
      Math.sin(seed * 0.7 + i * 0.45) * 0.35 +
      Math.sin(seed * 1.3 + i * 0.18) * 0.25 +
      0.4;
    heights.push(Math.max(0.12, Math.min(1, (n + 1) / 2)));
  }
  return heights;
}

export default function CreatorDashboardPage() {
  const auth = useDashboardAuth(DASHBOARD_LOGIN_MESSAGE);
  const [tab, setTab] = useState<CreatorTab>("campaigns");
  const [pages, setPages] = useState<LinkedPage[]>([]);
  const [campaignRows, setCampaignRows] = useState<CampaignWithSong[]>([]);
  const [submissionRows, setSubmissionRows] = useState<SubmittedClipRow[]>([]);
  const [activePageId, setActivePageId] = useState("");
  const [selectedPageId, setSelectedPageId] = useState("");
  const [verifyStep, setVerifyStep] = useState<1 | 2>(1);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [submitCampaign, setSubmitCampaign] = useState<Campaign | null>(null);
  const [payoutRequested, setPayoutRequested] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [verificationSubmitting, setVerificationSubmitting] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewRef = useRef<string | null>(null);
  previewRef.current = screenshotPreview;

  const campaigns = useMemo(
    () =>
      campaignRows
        .map(campaignRowToCampaign)
        .filter((campaign): campaign is Campaign => campaign !== null),
    [campaignRows],
  );

  const submissions = useMemo(
    () =>
      submissionRows.map((row) =>
        submissionRowToSubmission(row, pages, campaignRows),
      ),
    [submissionRows, pages, campaignRows],
  );

  const selectedPage =
    pages.find((page) => page.id === selectedPageId) ?? pages[0] ?? null;
  const activePage =
    pages.find((page) => page.id === activePageId) ??
    pages.find((page) => page.status === "verified") ??
    null;
  const verifiedPages = pages.filter((page) => page.status === "verified");
  const isVerified = verifiedPages.length > 0;
  const canSubmitClips = Boolean(activePage && activePage.status === "verified");
  const canSubmitVerification =
    Boolean(selectedPage) &&
    selectedPage?.status === "unverified" &&
    Boolean(screenshotFile);
  const canRequestPayout = AVAILABLE_BALANCE >= PAYOUT_THRESHOLD;
  const gaugeProgress = Math.min(
    100,
    (AVAILABLE_BALANCE / PAYOUT_THRESHOLD) * 100,
  );
  const primaryPlatform =
    activePage?.platform ?? selectedPage?.platform ?? "tiktok";

  const refreshPages = useCallback(async () => {
    const { data, error } = await fetchMyPages();
    if (error && !data.length) {
      setActionError(supabaseErrorMessage(error));
    }
    const mapped = data.map(pageRowToLinkedPage);
    setPages(mapped);
    return mapped;
  }, []);

  const refreshSubmissions = useCallback(async () => {
    const { data, error } = await fetchMySubmissions();
    if (error) {
      setActionError(supabaseErrorMessage(error));
    }
    setSubmissionRows(data);
    return data;
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (auth.status !== "authed") return;

    setLoading(true);
    setActionError(null);

    const [
      { data: pageData, error: pagesError },
      { data: campaignData, error: campaignsError },
      { data: submissionData, error: submissionsError },
    ] = await Promise.all([
      fetchMyPages(),
      fetchActiveCampaignsWithSongs(),
      fetchMySubmissions(),
    ]);

    if (pagesError || submissionsError) {
      setActionError(
        supabaseErrorMessage(pagesError ?? submissionsError),
      );
    }

    if (campaignsError) {
      setActionError(supabaseErrorMessage(campaignsError));
    }

    const mappedPages = pageData.map(pageRowToLinkedPage);
    setPages(mappedPages);
    setCampaignRows(campaignData);
    setSubmissionRows(submissionData);

    let storedActive: string | null = null;
    try {
      storedActive = window.localStorage.getItem(ACTIVE_PAGE_STORAGE_KEY);
    } catch {
      storedActive = null;
    }

    const preferred =
      mappedPages.find((page) => page.id === storedActive) ??
      mappedPages.find((page) => page.status === "verified") ??
      mappedPages[0];

    if (preferred) {
      setActivePageId(preferred.id);
      setSelectedPageId(preferred.id);
    } else {
      setActivePageId("");
      setSelectedPageId("");
    }

    setLoading(false);
  }, [auth.status]);

  useEffect(() => {
    if (auth.status === "authed") {
      void loadDashboardData();
    } else if (auth.status === "guest") {
      setLoading(false);
    }
  }, [auth.status, loadDashboardData]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function setActive(pageId: string) {
    setActivePageId(pageId);
    persistActivePageId(pageId);
  }

  function applyScreenshot(file: File | null) {
    setScreenshotPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
    setScreenshotFile(file);
  }

  async function copyBioCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  function handleSelectPage(pageId: string) {
    setSelectedPageId(pageId);
    setVerifyStep(1);
    applyScreenshot(null);
  }

  async function handleSubmitVerification() {
    if (!selectedPage || !canSubmitVerification || !screenshotFile) return;

    setActionError(null);
    setVerificationSubmitting(true);

    try {
      const { userId } = await getAuthedUserId();
      if (!userId) {
        setActionError("Please log in to submit verification proof.");
        return;
      }

      const { proofUrl, error: uploadError } = await uploadPageProof(
        screenshotFile,
        userId,
        selectedPage.id,
      );
      if (uploadError) {
        setActionError(supabaseErrorMessage(uploadError));
        return;
      }

      const { error: proofError } = await submitPageProof(
        selectedPage.id,
        proofUrl,
      );
      if (proofError) {
        setActionError(supabaseErrorMessage(proofError));
        return;
      }

      const refreshed = await refreshPages();
      const updated = refreshed.find((page) => page.id === selectedPage.id);
      if (updated) setSelectedPageId(updated.id);
      applyScreenshot(null);
      setVerifyStep(1);
    } finally {
      setVerificationSubmitting(false);
    }
  }

  async function handleLinkNewPage(platform: CreatorPlatform, handle: string) {
    const clean = normalizeHandle(handle);
    const lockKey = pageLockKey(platform, clean);
    if (
      pages.some(
        (page) => pageLockKey(page.platform, page.handle) === lockKey,
      )
    ) {
      return {
        ok: false as const,
        error: "This page is already linked. Each handle can only be locked once.",
      };
    }

    const bioCode = generateBioCode();
    const { data, error } = await insertPage({
      platform: uiPlatformToDb(platform),
      handle: clean,
      bioCode,
    });

    if (error || !data) {
      return {
        ok: false as const,
        error: supabaseErrorMessage(error),
      };
    }

    await refreshPages();
    setSelectedPageId(data.id);
    setVerifyStep(1);
    applyScreenshot(null);
    setIsLinkModalOpen(false);
    return { ok: true as const };
  }

  async function togglePreview(campaign: Campaign) {
    if (!isVerified) return;
    if (!audioRef.current) audioRef.current = new Audio();
    const audio = audioRef.current;
    if (playingId === campaign.id) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    audio.pause();
    audio.src = campaign.audio;
    try {
      await audio.play();
      setPlayingId(campaign.id);
      window.setTimeout(() => {
        if (audioRef.current === audio) {
          audio.pause();
          setPlayingId((current) =>
            current === campaign.id ? null : current,
          );
        }
      }, 4000);
    } catch {
      setPlayingId(null);
    }
  }

  async function handleSubmitClip(url: string) {
    if (!canSubmitClips || !activePage || !submitCampaign) {
      throw new Error("Select a verified page before submitting.");
    }

    setActionError(null);

    const { error } = await insertClipSubmission({
      campaignId: submitCampaign.id,
      pageId: activePage.id,
      clipUrl: url,
    });

    if (error) {
      throw new Error(supabaseErrorMessage(error));
    }

    await refreshSubmissions();
    setSubmitCampaign(null);
    setTab("history");
    setToast("Reel submitted · pending review");
    window.setTimeout(() => setToast(null), 2800);
  }

  if (auth.status === "loading") {
    return <DashboardAuthLoading label="Loading creator studio…" />;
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
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5 md:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium tracking-[0.18em]">
              WE REELS
            </Link>
            <span className="hidden h-4 w-px bg-white/10 sm:block" />
            <p className="hidden text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase sm:block">
              Creator Studio
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="rounded-full border border-white/[0.07] bg-[#0E111B]/50 px-3 py-1.5 text-[10px] font-mono tracking-[0.14em] text-slate-400 uppercase">
              {platformLabel(primaryPlatform)}
            </span>
            <span className="hidden rounded-full border border-white/[0.07] bg-[#0E111B]/50 px-3 py-1.5 text-[11px] text-slate-300 sm:inline">
              {formatLkr(AVAILABLE_BALANCE)}
            </span>
            <UserProfileHeader />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8 md:px-8 md:py-12">
        {loading ? (
          <div className="rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 px-6 py-5 text-center text-sm text-slate-400 backdrop-blur-xl">
            Loading creator studio…
          </div>
        ) : null}

        {actionError ? (
          <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 px-6 py-4 text-sm text-amber-100">
            {actionError}
          </div>
        ) : null}

        {/* Floating pill tabs */}
        <div className="flex justify-center">
          <nav
            className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/[0.07] bg-[#0E111B]/50 p-1.5 backdrop-blur-xl"
            aria-label="Creator studio tabs"
          >
            {CREATOR_TABS.map((item) => {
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
                eyebrow="Inventory"
                title="Campaigns"
                body="Wide audio cards with waveform preview. Submissions unlock after page verification."
              />

              <div className="relative">
                <div
                  className={[
                    "grid gap-8 md:grid-cols-2 md:gap-10",
                    !isVerified ? "pointer-events-none opacity-60" : "",
                  ].join(" ")}
                >
                  {campaigns.length === 0 && !loading ? (
                    <div className="col-span-full rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 px-8 py-12 text-center text-sm text-slate-400">
                      No active campaigns right now. Check back soon.
                    </div>
                  ) : null}
                  {campaigns.map((campaign) => {
                    const playing = playingId === campaign.id;
                    return (
                      <article key={campaign.id} className={card}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className={labelClass}>
                              {platformLabel(campaign.platform)}
                            </p>
                            <h3 className="mt-3 truncate text-xl font-medium tracking-tight text-white">
                              {campaign.title}
                            </h3>
                            <p className="mt-1 text-sm text-slate-400">
                              {campaign.artist}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full border border-white/[0.07] px-3 py-1 text-[11px] text-slate-300">
                            LKR {campaign.cpm} / 1K
                          </span>
                        </div>

                        <div className="mt-8 flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => togglePreview(campaign)}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/[0.07] text-white transition hover:border-[#6366F1]/40 hover:text-[#A5B4FC]"
                            aria-label={playing ? "Pause preview" : "Play preview"}
                          >
                            {playing ? (
                              <Pause className="size-4" strokeWidth={1.75} />
                            ) : (
                              <Play className="size-4 translate-x-0.5" strokeWidth={1.75} />
                            )}
                          </button>
                          <Waveform
                            seed={campaign.waveSeed}
                            active={playing}
                          />
                          <span className="shrink-0 font-mono text-[11px] tracking-wide text-slate-500">
                            {campaign.duration}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSubmitCampaign(campaign)}
                          disabled={!canSubmitClips}
                          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {canSubmitClips ? (
                            <Sparkles className="size-4" strokeWidth={1.75} />
                          ) : (
                            <Lock className="size-4" strokeWidth={1.75} />
                          )}
                          {canSubmitClips ? "Start Reeling" : "Verify to Apply"}
                        </button>
                      </article>
                    );
                  })}
                </div>

                {!isVerified ? (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6 backdrop-blur-md">
                    <div className="max-w-sm rounded-3xl border border-white/[0.07] bg-[#0E111B]/80 px-8 py-7 text-center backdrop-blur-xl">
                      <Lock className="mx-auto size-4 text-slate-400" strokeWidth={1.75} />
                      <p className="mt-4 text-sm font-medium tracking-tight text-white">
                        Verify Bio to Unlock Submissions
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Open Verification &amp; Pages to complete the dual-layer check.
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.section>
          ) : null}

          {tab === "verify" ? (
            <motion.section
              key="verify"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionIntro
                  eyebrow="Access"
                  title="Verification & Pages"
                  body="A focused two-step flow: copy your unique bio code, then drop screenshot proof."
                />
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#6366F1] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5]"
                >
                  <Plus className="size-4" strokeWidth={1.75} />
                  Link New Page
                </button>
              </div>

              <div className="grid gap-8 md:gap-10 lg:grid-cols-[0.85fr_1.35fr]">
                <div className={`${card} space-y-5`}>
                  <p className={labelClass}>Linked pages</p>
                  <div className="space-y-3">
                    {pages.length === 0 ? (
                      <p className="rounded-2xl border border-white/[0.07] px-4 py-4 text-sm text-slate-500">
                        No pages linked yet. Add a page to start verification.
                      </p>
                    ) : null}
                    {pages.map((page) => {
                      const selected = page.id === selectedPageId;
                      return (
                        <button
                          key={page.id}
                          type="button"
                          onClick={() => handleSelectPage(page.id)}
                          className={[
                            "flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left transition-all duration-300",
                            selected
                              ? "border-[#6366F1]/40 bg-[#6366F1]/10"
                              : "border-white/[0.07] hover:border-white/15",
                          ].join(" ")}
                        >
                          <span>
                            <span className="block text-sm font-medium tracking-tight text-white">
                              {formatHandle(page.platform, page.handle)}
                            </span>
                            <span className="mt-1 block text-xs text-slate-500">
                              {platformLabel(page.platform)}
                            </span>
                          </span>
                          <StatusChip status={page.status} />
                        </button>
                      );
                    })}
                  </div>

                  {verifiedPages.length > 0 ? (
                    <div className="space-y-3 border-t border-white/[0.06] pt-5">
                      <p className={labelClass}>Active submit page</p>
                      {verifiedPages.map((page) => {
                        const selected = page.id === activePageId;
                        return (
                          <button
                            key={page.id}
                            type="button"
                            onClick={() => setActive(page.id)}
                            className={[
                              "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition",
                              selected
                                ? "border-[#6366F1]/40 bg-[#6366F1]/10 text-white"
                                : "border-white/[0.07] text-slate-400 hover:border-white/15",
                            ].join(" ")}
                          >
                            <span>
                              {formatHandle(page.platform, page.handle)}
                            </span>
                            <span className="text-[10px] font-mono tracking-[0.16em] uppercase">
                              {selected ? "Active" : "Switch"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {selectedPage ? (
                  <div className={`${card} space-y-8`}>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className={labelClass}>2-step verification wizard</p>
                        <h3 className="mt-3 text-2xl font-medium tracking-tight text-white">
                          {platformLabel(selectedPage.platform)}
                        </h3>
                        <p className="mt-1 text-sm text-slate-400">
                          {formatHandle(selectedPage.platform, selectedPage.handle)}
                        </p>
                      </div>
                      <StatusChip status={selectedPage.status} />
                    </div>

                    <div className="flex gap-2">
                      {[1, 2].map((step) => (
                        <button
                          key={step}
                          type="button"
                          onClick={() => setVerifyStep(step as 1 | 2)}
                          className={[
                            "rounded-full px-3 py-1.5 text-[10px] font-mono tracking-[0.16em] uppercase transition",
                            verifyStep === step
                              ? "bg-[#6366F1] text-white"
                              : "border border-white/[0.07] text-slate-500",
                          ].join(" ")}
                        >
                          Step {step}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {verifyStep === 1 ? (
                        <motion.div
                          key="v1"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="space-y-4"
                        >
                          <p className={labelClass}>Step 1 · Bio code</p>
                          <div className="flex flex-col gap-3 sm:flex-row">
                            <code className="flex-1 rounded-2xl border border-white/[0.07] bg-[#08090D]/70 px-5 py-4 font-mono text-sm tracking-[0.18em] text-slate-200">
                              {selectedPage.bioCode}
                            </code>
                            <button
                              type="button"
                              onClick={() => copyBioCode(selectedPage.bioCode)}
                              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/[0.07] px-5 py-4 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
                            >
                              <Copy className="size-4" strokeWidth={1.75} />
                              {copied ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <p className="text-xs leading-5 text-slate-500">
                            Paste this exact code into your page bio, then continue to screenshot proof.
                          </p>
                          <button
                            type="button"
                            onClick={() => setVerifyStep(2)}
                            className="inline-flex items-center justify-center rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5]"
                          >
                            Continue to Step 2
                          </button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="v2"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="space-y-4"
                        >
                          <p className={labelClass}>Step 2 · Screenshot proof</p>
                          <ScreenshotDropzone
                            previewUrl={screenshotPreview}
                            fileName={screenshotFile?.name ?? null}
                            disabled={selectedPage.status !== "unverified"}
                            onFileSelected={applyScreenshot}
                            onClear={() => applyScreenshot(null)}
                          />
                          <div className="flex flex-col gap-3 sm:flex-row">
                            <button
                              type="button"
                              onClick={() => setVerifyStep(1)}
                              className="inline-flex items-center justify-center rounded-2xl border border-white/[0.07] px-5 py-3.5 text-sm text-slate-400 transition hover:border-white/15 hover:text-white"
                            >
                              Back
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleSubmitVerification()}
                              disabled={
                                !canSubmitVerification || verificationSubmitting
                              }
                              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {selectedPage.status === "verified" ? (
                                <>
                                  <ShieldCheck className="size-4" strokeWidth={1.75} />
                                  Verified &amp; DB Locked
                                </>
                              ) : selectedPage.status === "pending_approval" ? (
                                <>
                                  <Clock3 className="size-4" strokeWidth={1.75} />
                                  Pending Admin Review
                                </>
                              ) : verificationSubmitting ? (
                                <>
                                  <Clock3 className="size-4" strokeWidth={1.75} />
                                  Submitting…
                                </>
                              ) : (
                                <>
                                  <Upload className="size-4" strokeWidth={1.75} />
                                  Submit for Verification
                                </>
                              )}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : null}
              </div>
            </motion.section>
          ) : null}

          {tab === "wallet" ? (
            <motion.section
              key="wallet"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Settlement"
                title="Payouts & Bank"
                body="Gross earnings, platform fee breakdown, threshold tracking, and bank card summary."
              />

              <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                <div className={card}>
                  <p className={labelClass}>Available balance</p>
                  <p className="mt-5 text-3xl font-medium tracking-tight text-white">
                    {formatLkr(AVAILABLE_BALANCE)}
                  </p>
                </div>
                <div className={card}>
                  <p className={labelClass}>Pending hold · 3–5 days</p>
                  <p className="mt-5 text-3xl font-medium tracking-tight text-slate-300">
                    {formatLkr(PENDING_HOLD)}
                  </p>
                </div>
              </div>

              <div className={`${card} space-y-6`}>
                <p className={labelClass}>Payout preview · fee applied at withdrawal</p>
                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Gross earnings</p>
                    <p className="mt-2 text-xl font-medium tracking-tight text-white">
                      {formatLkr(GROSS_EARNINGS)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">
                      Processing &amp; platform fee ({PLATFORM_FEE_PERCENTAGE}%)
                    </p>
                    <p className="mt-2 text-xl font-medium tracking-tight text-rose-300">
                      −{formatLkr(platformFeeAmount(GROSS_EARNINGS))}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Net payable to bank</p>
                    <p className="mt-2 text-xl font-medium tracking-tight text-emerald-300">
                      {formatLkr(netPayableAmount(GROSS_EARNINGS))}
                    </p>
                  </div>
                </div>
              </div>

              <div className={`${card} space-y-8`}>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className={labelClass}>Withdrawal threshold</p>
                    <h3 className="mt-3 text-xl font-medium tracking-tight text-white">
                      LKR 2,500 minimum
                    </h3>
                  </div>
                  <p className="font-mono text-xs tracking-wide text-slate-500">
                    {formatLkr(AVAILABLE_BALANCE)} / {formatLkr(PAYOUT_THRESHOLD)}
                  </p>
                </div>

                <div className="relative mx-auto flex size-44 items-center justify-center">
                  <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="6"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="#6366F1"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 52}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                      animate={{
                        strokeDashoffset:
                          2 * Math.PI * 52 * (1 - gaugeProgress / 100),
                      }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="text-center">
                    <p className="text-2xl font-medium tracking-tight text-white">
                      {Math.round(gaugeProgress)}%
                    </p>
                    <p className="mt-1 text-[10px] font-mono tracking-[0.16em] text-slate-500 uppercase">
                      Progress
                    </p>
                  </div>
                </div>

                <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className="h-full rounded-full bg-[#6366F1]"
                    initial={{ width: 0 }}
                    animate={{ width: `${gaugeProgress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>

                <p className="text-center text-xs leading-5 text-slate-500">
                  A minimal {PLATFORM_FEE_PERCENTAGE}% platform processing fee is
                  applied at payout.
                </p>

                <button
                  type="button"
                  disabled={!canRequestPayout || payoutRequested}
                  onClick={() => setPayoutRequested(true)}
                  className={[
                    "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-medium transition",
                    canRequestPayout && !payoutRequested
                      ? "bg-[#6366F1] text-white shadow-[0_0_28px_rgba(99,102,241,0.22)] hover:bg-[#7375F5]"
                      : "cursor-not-allowed border border-white/[0.07] text-slate-500",
                  ].join(" ")}
                >
                  {payoutRequested ? (
                    <>
                      <CheckCircle2 className="size-4" strokeWidth={1.75} />
                      Payout requested
                    </>
                  ) : canRequestPayout ? (
                    <>
                      <Wallet className="size-4" strokeWidth={1.75} />
                      Request Payout
                    </>
                  ) : (
                    <>
                      <Lock className="size-4" strokeWidth={1.75} />
                      Request Payout
                    </>
                  )}
                </button>
              </div>

              <div className={`${card} space-y-4`}>
                <p className={labelClass}>Bank card summary</p>
                <BankRow bank="Bank of Ceylon" account="**** 4821" primary />
                <BankRow bank="Commercial Bank" account="**** 9910" />
                <BankRow bank="Sampath Bank" account="**** 2204" />
              </div>
            </motion.section>
          ) : null}

          {tab === "history" ? (
            <motion.section
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 md:space-y-10"
            >
              <SectionIntro
                eyebrow="Applications"
                title="My Submissions"
                body="Track every reel you applied with — pending review, holds, and cleared earnings."
              />

              <div className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 backdrop-blur-xl">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        {["Clip", "Page", "Views", "Earnings", "Status"].map(
                          (heading) => (
                            <th
                              key={heading}
                              className="px-7 py-5 text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase first:pl-8 md:px-8"
                            >
                              {heading}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {submissions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-7 py-10 text-center text-sm text-slate-500 md:px-8"
                          >
                            No clip submissions yet. Apply from Campaigns to get started.
                          </td>
                        </tr>
                      ) : null}
                      {submissions.map((submission) => (
                        <tr
                          key={submission.id}
                          className="border-b border-white/[0.04] last:border-0"
                        >
                          <td className="px-7 py-6 md:px-8">
                            <p className="font-medium tracking-tight text-white">
                              {submission.campaignTitle}
                            </p>
                            <a
                              href={submission.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 block max-w-[220px] truncate text-xs text-slate-500 transition hover:text-[#A5B4FC]"
                            >
                              {submission.url}
                            </a>
                          </td>
                          <td className="px-7 py-6 text-slate-400 md:px-8">
                            {submission.pageHandle}
                          </td>
                          <td className="px-7 py-6 text-slate-300 md:px-8">
                            {formatViews(submission.views)}
                          </td>
                          <td className="px-7 py-6 text-slate-200 md:px-8">
                            {formatLkr(submission.earningsLkr)}
                          </td>
                          <td className="px-7 py-6 md:px-8">
                            {submission.holdStatus === "available" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                                <CheckCircle2
                                  className="size-3.5"
                                  strokeWidth={1.75}
                                />
                                Cleared
                              </span>
                            ) : submission.holdStatus === "pending_review" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
                                <Clock3 className="size-3.5" strokeWidth={1.75} />
                                Pending Review
                              </span>
                            ) : submission.holdStatus === "rejected" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300">
                                <X className="size-3.5" strokeWidth={1.75} />
                                Rejected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] px-2.5 py-1 text-[11px] text-slate-400">
                                <Clock3 className="size-3.5" strokeWidth={1.75} />
                                {submission.holdDaysLeft}d hold
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </main>

      <LinkNewPageModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSubmit={handleLinkNewPage}
      />
      <SubmitClipModal
        campaign={submitCampaign}
        activePage={activePage}
        verifiedPages={verifiedPages}
        activePageId={activePageId}
        onSwitchPage={setActive}
        onClose={() => setSubmitCampaign(null)}
        onSubmit={handleSubmitClip}
      />

      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/[0.08] bg-[#0E111B]/95 px-4 py-2.5 text-xs text-slate-200 shadow-2xl backdrop-blur-xl"
          >
            <CheckCircle2 className="size-3.5 text-emerald-400" strokeWidth={1.75} />
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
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

function Waveform({ seed, active }: { seed: number; active: boolean }) {
  const bars = useMemo(() => waveHeights(seed), [seed]);
  return (
    <div className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden="true">
      {bars.map((height, index) => (
        <span
          key={`${seed}-${index}`}
          className={[
            "w-[2px] rounded-full transition-all duration-300",
            active ? "bg-[#6366F1]" : "bg-white/20",
          ].join(" ")}
          style={{
            height: `${Math.max(18, height * 100)}%`,
            transform: active ? `scaleY(${0.85 + (index % 3) * 0.08})` : "scaleY(1)",
          }}
        />
      ))}
    </div>
  );
}

function StatusChip({ status }: { status: VerificationStatus }) {
  if (status === "verified") {
    return (
      <span className="rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-1 text-[10px] font-mono tracking-[0.16em] text-[#A5B4FC] uppercase">
        Verified
      </span>
    );
  }
  if (status === "pending_approval") {
    return (
      <span className="rounded-full border border-white/[0.07] px-2.5 py-1 text-[10px] font-mono tracking-[0.16em] text-slate-400 uppercase">
        Pending
      </span>
    );
  }
  return (
    <span className="rounded-full border border-white/[0.07] px-2.5 py-1 text-[10px] font-mono tracking-[0.16em] text-slate-500 uppercase">
      Unverified
    </span>
  );
}

function BankRow({
  bank,
  account,
  primary = false,
}: {
  bank: string;
  account: string;
  primary?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] px-4 py-4 transition hover:border-white/15">
      <div>
        <p className="text-sm font-medium tracking-tight text-white">{bank}</p>
        <p className="mt-1 font-mono text-xs text-slate-500">{account}</p>
      </div>
      {primary ? (
        <span className="text-[10px] font-mono tracking-[0.16em] text-[#A5B4FC] uppercase">
          Primary
        </span>
      ) : null}
    </div>
  );
}

function ScreenshotDropzone({
  previewUrl,
  fileName,
  disabled,
  onFileSelected,
  onClear,
}: {
  previewUrl: string | null;
  fileName: string | null;
  disabled: boolean;
  onFileSelected: (file: File | null) => void;
  onClear: () => void;
}) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  function acceptFile(file: File | undefined) {
    if (!file || disabled || !file.type.startsWith("image/")) return;
    onFileSelected(file);
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor={inputId}
        onDragEnter={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e: DragEvent<HTMLLabelElement>) => {
          e.preventDefault();
          setIsDragging(false);
          acceptFile(e.dataTransfer.files?.[0]);
        }}
        className={[
          "flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed px-5 py-8 text-center transition-all duration-300",
          disabled
            ? "cursor-not-allowed border-white/[0.07] opacity-50"
            : isDragging
              ? "border-[#6366F1]/45 bg-[#6366F1]/10"
              : "border-white/10 hover:border-white/20",
        ].join(" ")}
      >
        <input
          id={inputId}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={disabled}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            acceptFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {previewUrl ? (
          <div className="w-full space-y-3">
            <img
              src={previewUrl}
              alt="Screenshot preview"
              className="mx-auto max-h-40 rounded-2xl border border-white/[0.07] object-contain"
            />
            <p className="truncate text-xs text-slate-500">
              {fileName ?? "Screenshot selected"}
            </p>
          </div>
        ) : (
          <>
            <ImagePlus className="mb-3 size-5 text-slate-500" strokeWidth={1.5} />
            <p className="text-sm font-medium tracking-tight text-slate-200">
              Drop screenshot here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Code &amp; timestamp must be visible
            </p>
          </>
        )}
      </label>
      {previewUrl && !disabled ? (
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-slate-500 transition hover:text-slate-300"
        >
          Remove screenshot
        </button>
      ) : null}
    </div>
  );
}

function LinkNewPageModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    platform: CreatorPlatform,
    handle: string,
  ) =>
    | Promise<{ ok: true } | { ok: false; error: string }>
    | { ok: true }
    | { ok: false; error: string };
}) {
  const titleId = useId();
  const [platform, setPlatform] = useState<CreatorPlatform>("tiktok");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPlatform("tiktok");
    setHandle("");
    setError("");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const meta =
    CREATOR_PLATFORMS.find((option) => option.id === platform) ??
    CREATOR_PLATFORMS[1];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const clean = normalizeHandle(handle);
    if (clean.length < 2) {
      setError("Enter a valid username / page ID.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await onSubmit(platform, clean);
      if (!result.ok) setError(result.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-white/[0.07] bg-[#0E111B]/95 p-8 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" strokeWidth={1.5} />
            </button>
            <p className={labelClass}>Pages</p>
            <h2
              id={titleId}
              className="mt-3 text-2xl font-medium tracking-tight text-white"
            >
              Link New Page
            </h2>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {CREATOR_PLATFORMS.map((option) => {
                  const selected = platform === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPlatform(option.id)}
                      className={[
                        "rounded-2xl border px-3 py-3 text-xs transition",
                        selected
                          ? "border-[#6366F1]/40 bg-[#6366F1]/10 text-white"
                          : "border-white/[0.07] text-slate-400 hover:border-white/15",
                      ].join(" ")}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <div>
                <label htmlFor="new-handle" className="mb-2 block text-xs text-slate-400">
                  {meta.handleLabel}
                </label>
                <input
                  id="new-handle"
                  value={handle}
                  onChange={(e) => {
                    setHandle(e.target.value);
                    setError("");
                  }}
                  placeholder={meta.placeholder}
                  className={inputClass}
                  required
                />
              </div>
              {error ? <p className="text-xs text-rose-300/80">{error}</p> : null}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" strokeWidth={1.75} />
                {submitting ? "Adding…" : "Add Page"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SubmitClipModal({
  campaign,
  activePage,
  verifiedPages,
  activePageId,
  onSwitchPage,
  onClose,
  onSubmit,
}: {
  campaign: Campaign | null;
  activePage: LinkedPage | null;
  verifiedPages: LinkedPage[];
  activePageId: string;
  onSwitchPage: (pageId: string) => void;
  onClose: () => void;
  onSubmit: (url: string) => Promise<void> | void;
}) {
  const titleId = useId();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [reelPreview, setReelPreview] = useState<ReelPreviewMeta | null>(null);
  const [reelPreviewLoading, setReelPreviewLoading] = useState(false);
  const [reelPreviewError, setReelPreviewError] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const captionHint = useMemo(() => {
    if (!campaign) return "";
    const mention =
      activePage
        ? getMentionForCreatorPlatform(
            activePage.platform,
            campaign.targetPlatforms,
            campaign.platformHandles,
          )
        : primaryArtistMentionHandle(
            campaign.targetPlatforms,
            campaign.platformHandles,
          ) ?? campaign.artistMentionHandle;
    const hashtag = campaign.mandatoryHashtags[0] ?? "#we_reels";
    if (mention) {
      return `Make sure ${mention} & ${hashtag} are in your video caption!`;
    }
    return `Make sure ${hashtag} is in your video caption!`;
  }, [campaign, activePage]);

  const platformMentionLines = useMemo(() => {
    if (!campaign) return [];
    return campaign.targetPlatforms.map((platformId) => {
      const meta = CAMPAIGN_TARGET_PLATFORMS.find((item) => item.id === platformId);
      const mention = formatPlatformMention(platformId, campaign.platformHandles);
      return {
        platformId,
        label: meta?.label ?? platformId,
        mention,
      };
    });
  }, [campaign]);

  useEffect(() => {
    if (!campaign) return;
    setUrl("");
    setError("");
    setReelPreview(null);
    setReelPreviewLoading(false);
    setReelPreviewError(null);
    setPreviewPlaying(false);
    previewAudioRef.current?.pause();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
      previewAudioRef.current?.pause();
    };
  }, [campaign, onClose]);

  const isValid = useMemo(() => {
    try {
      const parsed = new URL(url.trim());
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
  }, [url]);

  useEffect(() => {
    if (!isValid || !url.trim()) {
      setReelPreview(null);
      setReelPreviewError(null);
      setReelPreviewLoading(false);
      return;
    }

    let cancelled = false;
    setReelPreviewLoading(true);
    setReelPreviewError(null);

    const timer = window.setTimeout(() => {
      void fetch(
        `/api/reel-preview?url=${encodeURIComponent(url.trim())}`,
      )
        .then(async (response) => {
          const json = (await response.json()) as {
            ok?: boolean;
            preview?: ReelPreviewMeta;
            error?: string;
          };
          if (cancelled) return;

          if (!json.ok || !json.preview) {
            setReelPreview(null);
            setReelPreviewError(
              json.error ??
                "Preview unavailable — link still looks valid for submit.",
            );
            return;
          }

          setReelPreview(json.preview);
        })
        .catch(() => {
          if (!cancelled) {
            setReelPreview(null);
            setReelPreviewError(
              "Preview unavailable — you can still submit if the reel is public.",
            );
          }
        })
        .finally(() => {
          if (!cancelled) setReelPreviewLoading(false);
        });
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [url, isValid]);

  async function toggleAudioPreview() {
    if (!campaign?.audio) return;
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio(campaign.audio);
      previewAudioRef.current.onended = () => setPreviewPlaying(false);
    }
    const audio = previewAudioRef.current;
    if (previewPlaying) {
      audio.pause();
      setPreviewPlaying(false);
      return;
    }
    try {
      audio.src = campaign.audio;
      await audio.play();
      setPreviewPlaying(true);
    } catch {
      setPreviewPlaying(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!activePage || activePage.status !== "verified") {
      setError("Select a verified page before submitting.");
      return;
    }
    if (!isValid) {
      setError("Paste a valid TikTok or Instagram Reel URL.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(url.trim());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit reel.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {campaign && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-[#0E111B]/75 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.18),_transparent_55%)]"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 rounded-lg p-2 text-slate-500 hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" strokeWidth={1.5} />
            </button>

            <div className="relative">
              <p className={labelClass}>Start Reeling · Apply</p>
              <h2
                id={titleId}
                className="mt-3 text-2xl font-medium tracking-tight text-white"
              >
                {campaign.title}
              </h2>
              <p className="mt-1 text-sm text-slate-400">{campaign.artist}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <p className={labelClass}>CPM rate</p>
                  <p className="mt-2 text-sm font-medium text-white">
                    LKR {campaign.cpm} / 1K views
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <p className={labelClass}>Audio track</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleAudioPreview()}
                      className="inline-flex size-8 items-center justify-center rounded-full border border-white/10 text-white transition hover:border-[#6366F1]/40"
                      aria-label={previewPlaying ? "Pause preview" : "Play preview"}
                    >
                      {previewPlaying ? (
                        <Pause className="size-3.5" strokeWidth={1.75} />
                      ) : (
                        <Play className="size-3.5 translate-x-px" strokeWidth={1.75} />
                      )}
                    </button>
                    <a
                      href={campaign.audio}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-xs text-[#A5B4FC] hover:underline"
                    >
                      Open track link
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-4">
                <p className="text-[10px] font-mono tracking-[0.2em] text-amber-200 uppercase">
                  Reeling Guidelines Checklist
                </p>
                <ul className="mt-3 space-y-2 text-sm text-amber-50/90">
                  <li>
                    <span className="text-amber-200/80">Mandatory hashtags:</span>{" "}
                    {campaign.mandatoryHashtags.join(" ")}
                  </li>
                  {platformMentionLines.map((line) =>
                    line.mention ? (
                      <li key={line.platformId}>
                        <span className="text-amber-200/80">
                          {line.label} tag/mention:
                        </span>{" "}
                        {line.mention}
                      </li>
                    ) : null,
                  )}
                  {platformMentionLines.every((line) => !line.mention) &&
                  campaign.artistMentionHandle ? (
                    <li>
                      <span className="text-amber-200/80">Mandatory tag/mention:</span>{" "}
                      {campaign.artistMentionHandle}
                    </li>
                  ) : null}
                  <li>Use the campaign audio clearly in your reel (no mute).</li>
                  <li>Post publicly on TikTok or Instagram Reels before submitting.</li>
                  <li>Paste the exact published URL — private or draft links are rejected.</li>
                </ul>
                {campaign.contentGuidelines ? (
                  <p className="mt-3 text-xs leading-5 text-amber-100/80">
                    Artist notes: {campaign.contentGuidelines}
                  </p>
                ) : null}
                <p className="mt-4 text-xs font-medium text-rose-300">
                  Videos violating content safety, lyrics, or artist brand integrity
                  will be rejected without any payout.
                </p>
              </div>

              <div className="mt-5 space-y-2">
                <p className={labelClass}>Submit from verified page</p>
                {verifiedPages.map((page) => {
                  const selected = page.id === activePageId;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => onSwitchPage(page.id)}
                      className={[
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition",
                        selected
                          ? "border-[#6366F1]/40 bg-[#6366F1]/10 text-white"
                          : "border-white/10 text-slate-400 hover:border-white/20",
                      ].join(" ")}
                    >
                      <span>
                        {formatHandle(page.platform, page.handle)} ·{" "}
                        {platformLabel(page.platform)}
                      </span>
                      {selected ? (
                        <span className="text-[10px] font-mono tracking-[0.16em] text-[#A5B4FC] uppercase">
                          Active
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="reel-url"
                    className="mb-2 block text-xs text-slate-400"
                  >
                    Enter your published TikTok / Instagram Reel URL
                  </label>
                  <input
                    id="reel-url"
                    type="url"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setError("");
                      setReelPreview(null);
                      setReelPreviewError(null);
                    }}
                    placeholder="https://www.tiktok.com/@you/video/..."
                    className={inputClass}
                    required
                  />
                </div>

                {isValid ? (
                  <ReelLinkPreviewCard
                    preview={reelPreview}
                    loading={reelPreviewLoading}
                    error={reelPreviewError}
                    captionHint={captionHint}
                  />
                ) : null}

                {error ? <p className="text-xs text-rose-300/80">{error}</p> : null}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex flex-1 items-center justify-center rounded-2xl border border-white/10 px-5 py-3.5 text-sm text-slate-300 transition hover:border-white/20 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!isValid || !activePage || submitting}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="size-4" strokeWidth={1.75} />
                    {submitting ? "Submitting…" : "Submit Reel"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
