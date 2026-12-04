"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Link2,
  Music2,
  ShieldCheck,
  User,
  Wallet,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

export type OnboardingRole = "creator" | "artist";

type AuthOnboardingModalProps = {
  isOpen: boolean;
  role: OnboardingRole;
  onClose: () => void;
};

type CreatorPlatform = "instagram" | "tiktok" | "facebook";

type CreatorForm = {
  fullName: string;
  email: string;
  whatsapp: string;
  platform: CreatorPlatform | "";
  handle: string;
  niche: string;
  audienceSize: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
};

type ArtistForm = {
  stageName: string;
  labelName: string;
  email: string;
  whatsapp: string;
  spotifyLink: string;
  appleOrYoutubeLink: string;
  genre: string;
  verificationHandle: string;
  contactMethod: "whatsapp" | "email" | "phone" | "";
};

const CREATOR_STEPS = [
  { id: "personal", label: "Personal Details", icon: User },
  { id: "page", label: "Creator Channel", icon: Link2 },
  { id: "settlement", label: "Verification & Settlement", icon: Wallet },
] as const;

const CREATOR_PLATFORMS: readonly {
  id: CreatorPlatform;
  label: string;
  badge: string;
  handleLabel: string;
  placeholder: string;
}[] = [
  {
    id: "instagram",
    label: "Instagram Reels",
    badge: "Instagram",
    handleLabel: "Instagram username",
    placeholder: "@your_handle",
  },
  {
    id: "tiktok",
    label: "TikTok",
    badge: "TikTok",
    handleLabel: "TikTok username",
    placeholder: "@your_handle",
  },
  {
    id: "facebook",
    label: "Facebook Reels",
    badge: "Facebook Reels",
    handleLabel: "Facebook page name / ID",
    placeholder: "your_page_id",
  },
] as const;

const LINKED_PAGES_STORAGE_KEY = "we-reels-linked-pages";
const ACTIVE_PAGE_STORAGE_KEY = "we-reels-active-page-id";
const PRIMARY_PLATFORM_STORAGE_KEY = "we-reels-primary-platform";

const ARTIST_STEPS = [
  { id: "identity", label: "Artist Identity", icon: User },
  { id: "music", label: "Music Profiles", icon: Music2 },
  { id: "security", label: "Verification & Security", icon: ShieldCheck },
] as const;

const NICHES = [
  "Dance / Trends",
  "Music Covers",
  "Lifestyle",
  "Comedy",
  "Beauty / Fashion",
  "Food",
  "Other",
] as const;

const AUDIENCE_SIZES = [
  "Under 5K",
  "5K – 25K",
  "25K – 100K",
  "100K – 500K",
  "500K+",
] as const;

const GENRES = [
  "Pop",
  "Hip-Hop / Rap",
  "R&B",
  "Electronic",
  "Indie",
  "Baila / Local",
  "Other",
] as const;

const emptyCreator: CreatorForm = {
  fullName: "",
  email: "",
  whatsapp: "",
  platform: "",
  handle: "",
  niche: "",
  audienceSize: "",
  bankName: "",
  accountNumber: "",
  accountHolderName: "",
};

const emptyArtist: ArtistForm = {
  stageName: "",
  labelName: "",
  email: "",
  whatsapp: "",
  spotifyLink: "",
  appleOrYoutubeLink: "",
  genre: "",
  verificationHandle: "",
  contactMethod: "",
};

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#6366F1]/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#6366F1]/25";

const labelClassName = "mb-1.5 block text-xs font-medium text-slate-400";

const selectClassName = `${inputClassName} appearance-none`;

function generateBioCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `VERIFY-${suffix}`;
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeHandle(value: string) {
  return value.trim().replace(/^@+/, "");
}

function isValidHandle(value: string) {
  const handle = normalizeHandle(value);
  return handle.length >= 2 && /^[a-zA-Z0-9._-]+$/.test(handle);
}

export function AuthOnboardingModal({
  isOpen,
  role,
  onClose,
}: AuthOnboardingModalProps) {
  const titleId = useId();
  const router = useRouter();
  const steps = role === "creator" ? CREATOR_STEPS : ARTIST_STEPS;

  const [stepIndex, setStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bioCode, setBioCode] = useState("VERIFY-XXXX");
  const [creator, setCreator] = useState<CreatorForm>(emptyCreator);
  const [artist, setArtist] = useState<ArtistForm>(emptyArtist);

  useEffect(() => {
    if (!isOpen) return;

    setStepIndex(0);
    setIsSubmitting(false);
    setCopied(false);
    setBioCode(generateBioCode());
    setCreator(emptyCreator);
    setArtist(emptyArtist);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, role, onClose]);

  const isLastStep = stepIndex === steps.length - 1;
  const progress = ((stepIndex + 1) / steps.length) * 100;
  const roleLabel = role === "creator" ? "Creator" : "Artist / Label";
  const accent =
    role === "creator"
      ? "from-[#10B981] to-[#34D399]"
      : "from-[#6366F1] to-[#818CF8]";

  function updateCreator<K extends keyof CreatorForm>(
    key: K,
    value: CreatorForm[K],
  ) {
    setCreator((prev) => ({ ...prev, [key]: value }));
  }

  function updateArtist<K extends keyof ArtistForm>(
    key: K,
    value: ArtistForm[K],
  ) {
    setArtist((prev) => ({ ...prev, [key]: value }));
  }

  function canContinue() {
    if (role === "creator") {
      if (stepIndex === 0) {
        return (
          creator.fullName.trim().length > 1 &&
          creator.email.includes("@") &&
          creator.whatsapp.trim().length >= 9
        );
      }
      if (stepIndex === 1) {
        return (
          (creator.platform === "tiktok" ||
            creator.platform === "instagram" ||
            creator.platform === "facebook") &&
          isValidHandle(creator.handle) &&
          creator.niche.length > 0 &&
          creator.audienceSize.length > 0
        );
      }
      return (
        creator.bankName.trim().length > 0 &&
        creator.accountNumber.trim().length >= 6 &&
        creator.accountHolderName.trim().length > 1
      );
    }

    if (stepIndex === 0) {
      return (
        artist.stageName.trim().length > 1 &&
        artist.email.includes("@") &&
        artist.whatsapp.trim().length >= 9
      );
    }
    if (stepIndex === 1) {
      return (
        isValidUrl(artist.spotifyLink) &&
        isValidUrl(artist.appleOrYoutubeLink) &&
        artist.genre.length > 0
      );
    }
    return (
      artist.verificationHandle.trim().length > 1 &&
      (artist.contactMethod === "whatsapp" ||
        artist.contactMethod === "email" ||
        artist.contactMethod === "phone")
    );
  }

  async function copyBioCode() {
    try {
      await navigator.clipboard.writeText(bioCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleContinue(event: FormEvent) {
    event.preventDefault();
    if (!canContinue() || isSubmitting) return;

    if (!isLastStep) {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
      return;
    }

    setIsSubmitting(true);
    const destination =
      role === "creator" ? "/dashboard/creator" : "/dashboard/artist";

    if (role === "creator" && creator.platform) {
      const handle = normalizeHandle(creator.handle);
      const pageId = `page-${Date.now()}`;
      const seededPage = {
        id: pageId,
        platform: creator.platform,
        handle,
        bioCode,
        status: "unverified" as const,
      };

      try {
        window.localStorage.setItem(
          PRIMARY_PLATFORM_STORAGE_KEY,
          creator.platform,
        );
        window.localStorage.setItem(
          LINKED_PAGES_STORAGE_KEY,
          JSON.stringify([seededPage]),
        );
        window.localStorage.setItem(ACTIVE_PAGE_STORAGE_KEY, pageId);
      } catch {
        // Ignore storage failures; dashboard falls back to defaults.
      }
    }

    onClose();
    router.push(destination);
  }

  function handleBack() {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Close onboarding modal"
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="relative z-10 max-h-[min(92vh,880px)] overflow-y-auto bg-[#0D1017]/95 backdrop-blur-2xl border border-white/15 rounded-3xl p-8 max-w-xl w-full text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" strokeWidth={1.5} />
            </button>

            <div className="mb-6 pr-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                {roleLabel} registration
              </p>
              <h2
                id={titleId}
                className="mt-2 text-2xl font-semibold tracking-tight text-white"
              >
                {steps[stepIndex].label}
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Step {stepIndex + 1} of {steps.length}
              </p>
            </div>

            <div className="mb-6">
              <div className="mb-3 flex items-center gap-2">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index === stepIndex;
                  const isComplete = index < stepIndex;

                  return (
                    <div key={step.id} className="flex flex-1 items-center gap-2">
                      <div
                        className={[
                          "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs transition",
                          isComplete
                            ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#34D399]"
                            : isActive
                              ? "border-[#6366F1]/60 bg-[#6366F1]/15 text-[#A5B4FC]"
                              : "border-white/10 bg-white/[0.03] text-slate-500",
                        ].join(" ")}
                        aria-current={isActive ? "step" : undefined}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="size-4" strokeWidth={1.75} />
                        ) : (
                          <Icon className="size-3.5" strokeWidth={1.75} />
                        )}
                      </div>
                      {index < steps.length - 1 && (
                        <div className="h-px flex-1 bg-white/10">
                          <div
                            className={`h-full bg-gradient-to-r ${accent} transition-all duration-300`}
                            style={{
                              width: index < stepIndex ? "100%" : "0%",
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${accent}`}
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>
            </div>

            <form onSubmit={handleContinue} className="space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${role}-${stepIndex}`}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-4"
                >
                  {role === "creator" && stepIndex === 0 && (
                    <>
                      <Field label="Full name" htmlFor="creator-name">
                        <input
                          id="creator-name"
                          className={inputClassName}
                          value={creator.fullName}
                          onChange={(e) =>
                            updateCreator("fullName", e.target.value)
                          }
                          placeholder="e.g. Sadeepa Sewmina"
                          autoComplete="name"
                          required
                        />
                      </Field>
                      <Field label="Email" htmlFor="creator-email">
                        <input
                          id="creator-email"
                          type="email"
                          className={inputClassName}
                          value={creator.email}
                          onChange={(e) =>
                            updateCreator("email", e.target.value)
                          }
                          placeholder="you@email.com"
                          autoComplete="email"
                          required
                        />
                      </Field>
                      <Field
                        label="WhatsApp number"
                        htmlFor="creator-whatsapp"
                      >
                        <input
                          id="creator-whatsapp"
                          type="tel"
                          className={inputClassName}
                          value={creator.whatsapp}
                          onChange={(e) =>
                            updateCreator("whatsapp", e.target.value)
                          }
                          placeholder="07X XXX XXXX"
                          autoComplete="tel"
                          required
                        />
                      </Field>
                    </>
                  )}

                  {role === "creator" && stepIndex === 1 && (
                    <>
                      <fieldset>
                        <legend className={labelClassName}>
                          Primary platform
                        </legend>
                        <div
                          className="grid gap-3 sm:grid-cols-3"
                          role="radiogroup"
                          aria-label="Primary content platform"
                        >
                          {CREATOR_PLATFORMS.map((option) => {
                            const selected = creator.platform === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() =>
                                  updateCreator("platform", option.id)
                                }
                                className={[
                                  "rounded-xl border px-3 py-3 text-sm font-medium transition",
                                  selected
                                    ? "border-[#6366F1]/60 bg-[#6366F1]/15 text-white"
                                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]",
                                ].join(" ")}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-3 text-xs leading-5 text-slate-500">
                          Select one starting platform and handle. You can add
                          and verify multiple social pages inside your Creator
                          Dashboard later.
                        </p>
                      </fieldset>
                      <Field
                        label={
                          CREATOR_PLATFORMS.find(
                            (option) => option.id === creator.platform,
                          )?.handleLabel ?? "Username / handle"
                        }
                        htmlFor="creator-handle"
                      >
                        <input
                          id="creator-handle"
                          type="text"
                          className={inputClassName}
                          value={creator.handle}
                          onChange={(e) =>
                            updateCreator("handle", e.target.value)
                          }
                          placeholder={
                            CREATOR_PLATFORMS.find(
                              (option) => option.id === creator.platform,
                            )?.placeholder ?? "@your_handle"
                          }
                          autoComplete="username"
                          required
                        />
                      </Field>
                      <Field label="Niche category" htmlFor="creator-niche">
                        <select
                          id="creator-niche"
                          className={selectClassName}
                          value={creator.niche}
                          onChange={(e) =>
                            updateCreator("niche", e.target.value)
                          }
                          required
                        >
                          <option value="" disabled>
                            Select niche
                          </option>
                          {NICHES.map((niche) => (
                            <option key={niche} value={niche}>
                              {niche}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field
                        label="Estimated audience size"
                        htmlFor="creator-audience"
                      >
                        <select
                          id="creator-audience"
                          className={selectClassName}
                          value={creator.audienceSize}
                          onChange={(e) =>
                            updateCreator("audienceSize", e.target.value)
                          }
                          required
                        >
                          <option value="" disabled>
                            Select audience size
                          </option>
                          {AUDIENCE_SIZES.map((size) => (
                            <option key={size} value={size}>
                              {size}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </>
                  )}

                  {role === "creator" && stepIndex === 2 && (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                            Bio verification code
                          </p>
                          {creator.platform ? (
                            <PlatformBadge platform={creator.platform} />
                          ) : null}
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <code className="flex-1 rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 px-4 py-3 font-mono text-sm tracking-[0.12em] text-[#34D399]">
                            {bioCode}
                          </code>
                          <button
                            type="button"
                            onClick={copyBioCode}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08]"
                          >
                            <Copy className="size-3.5" strokeWidth={1.75} />
                            {copied ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <p className="mt-3 text-xs leading-5 text-slate-500">
                          Add this exact code to your{" "}
                          {CREATOR_PLATFORMS.find(
                            (option) => option.id === creator.platform,
                          )?.label ?? "page"}{" "}
                          bio, then keep it until verification completes.
                        </p>
                      </div>
                      <Field label="Bank name" htmlFor="creator-bank">
                        <input
                          id="creator-bank"
                          className={inputClassName}
                          value={creator.bankName}
                          onChange={(e) =>
                            updateCreator("bankName", e.target.value)
                          }
                          placeholder="e.g. Commercial Bank"
                          required
                        />
                      </Field>
                      <Field
                        label="Account number"
                        htmlFor="creator-account-number"
                      >
                        <input
                          id="creator-account-number"
                          className={inputClassName}
                          value={creator.accountNumber}
                          onChange={(e) =>
                            updateCreator("accountNumber", e.target.value)
                          }
                          placeholder="XXXXXXXXXX"
                          inputMode="numeric"
                          required
                        />
                      </Field>
                      <Field
                        label="Account holder name"
                        htmlFor="creator-account-holder"
                      >
                        <input
                          id="creator-account-holder"
                          className={inputClassName}
                          value={creator.accountHolderName}
                          onChange={(e) =>
                            updateCreator("accountHolderName", e.target.value)
                          }
                          placeholder="Name as on bank account"
                          required
                        />
                      </Field>
                    </>
                  )}

                  {role === "artist" && stepIndex === 0 && (
                    <>
                      <Field
                        label="Stage / artist name"
                        htmlFor="artist-stage"
                      >
                        <input
                          id="artist-stage"
                          className={inputClassName}
                          value={artist.stageName}
                          onChange={(e) =>
                            updateArtist("stageName", e.target.value)
                          }
                          placeholder="How fans know you"
                          required
                        />
                      </Field>
                      <Field
                        label="Record label name"
                        htmlFor="artist-label"
                      >
                        <input
                          id="artist-label"
                          className={inputClassName}
                          value={artist.labelName}
                          onChange={(e) =>
                            updateArtist("labelName", e.target.value)
                          }
                          placeholder="Independent / label name"
                        />
                      </Field>
                      <Field label="Email" htmlFor="artist-email">
                        <input
                          id="artist-email"
                          type="email"
                          className={inputClassName}
                          value={artist.email}
                          onChange={(e) =>
                            updateArtist("email", e.target.value)
                          }
                          placeholder="you@email.com"
                          autoComplete="email"
                          required
                        />
                      </Field>
                      <Field
                        label="WhatsApp number"
                        htmlFor="artist-whatsapp"
                      >
                        <input
                          id="artist-whatsapp"
                          type="tel"
                          className={inputClassName}
                          value={artist.whatsapp}
                          onChange={(e) =>
                            updateArtist("whatsapp", e.target.value)
                          }
                          placeholder="07X XXX XXXX"
                          autoComplete="tel"
                          required
                        />
                      </Field>
                    </>
                  )}

                  {role === "artist" && stepIndex === 1 && (
                    <>
                      <Field
                        label="Spotify artist link"
                        htmlFor="artist-spotify"
                      >
                        <input
                          id="artist-spotify"
                          type="url"
                          className={inputClassName}
                          value={artist.spotifyLink}
                          onChange={(e) =>
                            updateArtist("spotifyLink", e.target.value)
                          }
                          placeholder="https://open.spotify.com/artist/..."
                          required
                        />
                      </Field>
                      <Field
                        label="Apple Music / YouTube channel link"
                        htmlFor="artist-secondary"
                      >
                        <input
                          id="artist-secondary"
                          type="url"
                          className={inputClassName}
                          value={artist.appleOrYoutubeLink}
                          onChange={(e) =>
                            updateArtist(
                              "appleOrYoutubeLink",
                              e.target.value,
                            )
                          }
                          placeholder="https://music.apple.com/... or YouTube"
                          required
                        />
                      </Field>
                      <Field
                        label="Primary music genre"
                        htmlFor="artist-genre"
                      >
                        <select
                          id="artist-genre"
                          className={selectClassName}
                          value={artist.genre}
                          onChange={(e) =>
                            updateArtist("genre", e.target.value)
                          }
                          required
                        >
                          <option value="" disabled>
                            Select genre
                          </option>
                          {GENRES.map((genre) => (
                            <option key={genre} value={genre}>
                              {genre}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </>
                  )}

                  {role === "artist" && stepIndex === 2 && (
                    <>
                      <Field
                        label="Official release verification handle"
                        htmlFor="artist-verify-handle"
                      >
                        <input
                          id="artist-verify-handle"
                          className={inputClassName}
                          value={artist.verificationHandle}
                          onChange={(e) =>
                            updateArtist(
                              "verificationHandle",
                              e.target.value,
                            )
                          }
                          placeholder="@officialhandle or label account"
                          required
                        />
                      </Field>
                      <fieldset>
                        <legend className={labelClassName}>
                          Preferred contact method
                        </legend>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              ["whatsapp", "WhatsApp"],
                              ["email", "Email"],
                              ["phone", "Phone"],
                            ] as const
                          ).map(([value, label]) => {
                            const selected = artist.contactMethod === value;
                            return (
                              <button
                                key={value}
                                type="button"
                                onClick={() =>
                                  updateArtist("contactMethod", value)
                                }
                                className={[
                                  "rounded-xl border px-3 py-3 text-sm font-medium transition",
                                  selected
                                    ? "border-[#6366F1]/60 bg-[#6366F1]/15 text-white"
                                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]",
                                ].join(" ")}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                      <p className="text-xs leading-5 text-slate-500">
                        We use this handle and contact method for release
                        ownership checks before campaign launch.
                      </p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={stepIndex === 0 || isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.75} />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!canContinue() || isSubmitting}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#6366F1] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isLastStep
                    ? isSubmitting
                      ? "Opening studio..."
                      : "Complete & Enter Studio"
                    : "Continue"}
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PlatformBadge({ platform }: { platform: CreatorPlatform }) {
  const badge =
    CREATOR_PLATFORMS.find((option) => option.id === platform)?.badge ??
    platform;

  return (
    <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-200 uppercase">
      {badge}
    </span>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClassName}>
        {label}
      </label>
      {children}
    </div>
  );
}
