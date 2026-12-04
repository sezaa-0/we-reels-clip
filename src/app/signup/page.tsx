"use client";

import { ensureProfile, normalizeWhatsAppPhone } from "@/lib/auth";
import { buildAuthCallbackUrl } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Music2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";

type SignupRole = "creator" | "artist";
type CreatorPlatform = "tiktok" | "instagram" | "facebook";

const CREATOR_PLATFORMS: readonly {
  id: CreatorPlatform;
  label: string;
  placeholder: string;
}[] = [
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "https://www.tiktok.com/@yourprofile",
  },
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/yourprofile",
  },
  {
    id: "facebook",
    label: "Facebook",
    placeholder: "https://www.facebook.com/yourpage",
  },
];

function formatCampaignTitle(slug: string) {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveRole(raw: string | null): SignupRole {
  if (raw === "artist") return "artist";
  // creator, reeler, or default
  return "creator";
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function platformLabel(platform: CreatorPlatform): string {
  if (platform === "tiktok") return "TikTok";
  if (platform === "instagram") return "Instagram";
  return "Facebook";
}

function urlMatchesPlatform(
  url: string,
  platform: CreatorPlatform,
): boolean {
  if (!isValidHttpUrl(url)) return false;

  try {
    const host = new URL(url.trim()).hostname.replace(/^www\./, "").toLowerCase();
    if (platform === "tiktok") {
      return host === "tiktok.com" || host.endsWith(".tiktok.com");
    }
    if (platform === "instagram") {
      return (
        host === "instagram.com" ||
        host.endsWith(".instagram.com") ||
        host === "instagr.am"
      );
    }
    return (
      host === "facebook.com" ||
      host.endsWith(".facebook.com") ||
      host === "fb.com" ||
      host.endsWith(".fb.com") ||
      host === "fb.watch"
    );
  } catch {
    return false;
  }
}

function getPlatformLinkWarning(
  url: string,
  platform: CreatorPlatform | null,
): string | null {
  const trimmed = url.trim();
  if (!trimmed || !platform) return null;

  if (!isValidHttpUrl(trimmed)) {
    return `Please enter a valid ${platformLabel(platform)} profile link`;
  }

  if (!urlMatchesPlatform(trimmed, platform)) {
    return `Please enter a valid ${platformLabel(platform)} profile link`;
  }

  return null;
}

function signupErrorMessage(error: unknown): string {
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string" && message.trim()) return message.trim();
  }
  return "An unexpected error occurred during signup.";
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const roleParam = searchParams.get("role");
  const campaignSlug = searchParams.get("campaign")?.trim() || "";
  const role = resolveRole(roleParam);
  const isArtist = role === "artist";
  const campaignTitle = campaignSlug
    ? formatCampaignTitle(campaignSlug)
    : null;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tiktokHandle, setTiktokHandle] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [socialPlatform, setSocialPlatform] =
    useState<CreatorPlatform | null>(null);
  const [profileLink, setProfileLink] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const authError = searchParams.get("error")?.trim();
    if (authError) setError(authError);
  }, [searchParams]);

  const roleBadge = isArtist ? "Artist / Label" : "Creator / Reeler";
  const formTitle = isArtist
    ? "Create your Artist Studio"
    : "Join as a Reeler";
  const formSubtitle = isArtist
    ? "Launch campaigns and get creators promoting your tracks."
    : "Connect your pages, post reels, and get paid for views.";
  const selectedPlatformMeta = CREATOR_PLATFORMS.find(
    (platform) => platform.id === socialPlatform,
  );
  const profileLinkWarning = useMemo(
    () => getPlatformLinkWarning(profileLink, socialPlatform),
    [profileLink, socialPlatform],
  );

  function handlePlatformChange(platform: CreatorPlatform) {
    setSocialPlatform(platform);
  }

  function handleProfileLinkChange(value: string) {
    setProfileLink(value);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setInfo(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const whatsapp = normalizeWhatsAppPhone(phone);
    if (!whatsapp) {
      setError("Enter a valid WhatsApp phone number.");
      return;
    }

    if (!isArtist) {
      if (!socialPlatform) {
        setError("Select your primary platform.");
        return;
      }
      if (!profileLink.trim()) {
        setError("Add your profile or page link.");
        return;
      }
      const linkWarning = getPlatformLinkWarning(profileLink, socialPlatform);
      if (linkWarning) {
        setError(linkWarning);
        return;
      }
    }

    if (isArtist) {
      const hasSocial =
        tiktokHandle.trim() ||
        instagramHandle.trim() ||
        facebookUrl.trim();
      if (!hasSocial) {
        setError("Add at least one TikTok, Instagram, or Facebook profile.");
        return;
      }
    }

    setSubmitting(true);
    const supabase = createClient();

    const postSignupNext =
      !isArtist && campaignSlug
        ? `/dashboard/creator?campaign=${encodeURIComponent(campaignSlug)}`
        : isArtist
          ? "/dashboard/artist"
          : "/dashboard/creator";

    const emailRedirectTo = buildAuthCallbackUrl(
      window.location.origin,
      postSignupNext,
    );

    const socialLink = profileLink.trim();

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: {
            role,
            full_name: fullName.trim(),
            whatsapp,
            social_platform: !isArtist ? socialPlatform : undefined,
            social_link: !isArtist ? socialLink : undefined,
            profile_link: !isArtist ? socialLink : undefined,
            tiktok_handle: tiktokHandle.trim() || undefined,
            instagram_handle: instagramHandle.trim() || undefined,
            facebook_url: facebookUrl.trim() || undefined,
            campaign_slug: campaignSlug || undefined,
          },
        },
      });

      if (signUpError) {
        setError(
          signUpError.message ||
            "An unexpected error occurred during signup.",
        );
        setSubmitting(false);
        return;
      }

      await ensureProfile({
        role,
        fullName: fullName.trim(),
        whatsapp,
      });

      // Persist WhatsApp on profile when the row already exists from trigger.
      if (data.user) {
        const profilePatch: Record<string, string | null> = {
          full_name: fullName.trim(),
          phone_number: whatsapp,
        };
        if (isArtist) {
          profilePatch.tiktok_handle = tiktokHandle.trim() || null;
          profilePatch.instagram_handle = instagramHandle.trim() || null;
          profilePatch.facebook_url = facebookUrl.trim() || null;
        }
        await supabase.from("profiles").update(profilePatch).eq("id", data.user.id);
      }

      if (!data.session) {
        setInfo(
          "Account created. Check your email to confirm, then sign in to continue.",
        );
        setSubmitting(false);
        return;
      }

      if (!isArtist && campaignSlug) {
        router.replace(
          `/dashboard/creator?campaign=${encodeURIComponent(campaignSlug)}`,
        );
        return;
      }

      router.replace(
        isArtist ? "/dashboard/artist" : "/dashboard/creator",
      );
    } catch (err) {
      setError(signupErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-md">
      {campaignTitle ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 backdrop-blur-xl"
        >
          <Music2 className="size-4 shrink-0 text-emerald-300" strokeWidth={1.75} />
          <p>
            Joining Campaign:{" "}
            <span className="font-medium text-white">{campaignTitle}</span> 🎵
          </p>
        </motion.div>
      ) : null}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0E111B]/70 p-7 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.2),_transparent_55%)]"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase">
                WE REELS
              </p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight text-white">
                {formTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">{formSubtitle}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/15 px-3 py-1.5 text-[11px] text-[#C7D2FE]">
              <ShieldCheck className="size-3.5" strokeWidth={1.75} />
              {roleBadge}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field
              id="full-name"
              label="Full Name"
              value={fullName}
              onChange={setFullName}
              placeholder="Sadeepa Sewmina"
              required
            />
            <Field
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@email.com"
              required
            />
            <Field
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="At least 6 characters"
              required
              minLength={6}
            />
            {!isArtist ? (
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs text-slate-400">Primary Platform</p>
                  <div
                    className="grid grid-cols-3 gap-2"
                    role="radiogroup"
                    aria-label="Primary platform"
                  >
                    {CREATOR_PLATFORMS.map((platform) => {
                      const selected = socialPlatform === platform.id;
                      return (
                        <button
                          key={platform.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handlePlatformChange(platform.id)}
                          className={[
                            "rounded-2xl border px-3 py-3 text-sm font-medium transition",
                            selected
                              ? "border-[#6366F1]/45 bg-[#6366F1]/15 text-white"
                              : "border-white/10 bg-[#08090D]/70 text-slate-400 hover:border-white/20 hover:text-white",
                          ].join(" ")}
                        >
                          {platform.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="profile-link"
                    className="mb-2 block text-xs text-slate-400"
                  >
                    Profile or Page Link
                  </label>
                  <input
                    id="profile-link"
                    type="url"
                    value={profileLink}
                    onChange={(e) => handleProfileLinkChange(e.target.value)}
                    placeholder={
                      selectedPlatformMeta?.placeholder ??
                      "https://instagram.com/yourprofile"
                    }
                    required
                    aria-invalid={Boolean(profileLinkWarning)}
                    className={[
                      "w-full rounded-2xl border bg-[#08090D]/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600",
                      profileLinkWarning
                        ? "border-rose-400/40 focus:border-rose-400/50"
                        : "border-white/10 focus:border-[#6366F1]/45",
                    ].join(" ")}
                  />
                  {profileLinkWarning ? (
                    <p className="mt-2 text-xs text-rose-300" role="alert">
                      {profileLinkWarning}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-[10px] font-mono tracking-[0.18em] text-slate-500 uppercase">
                  Artist social profiles
                </p>
                <Field
                  id="tiktok-handle"
                  label="TikTok Handle"
                  value={tiktokHandle}
                  onChange={setTiktokHandle}
                  placeholder="@mihiraan_official"
                />
                <Field
                  id="instagram-handle"
                  label="Instagram Handle"
                  value={instagramHandle}
                  onChange={setInstagramHandle}
                  placeholder="@mihiraan_official"
                />
                <Field
                  id="facebook-url"
                  label="Facebook Page Link"
                  type="url"
                  value={facebookUrl}
                  onChange={setFacebookUrl}
                  placeholder="https://www.facebook.com/your-page"
                />
                <p className="text-xs text-slate-500">
                  Add at least one profile so creators know where to tag you.
                </p>
              </div>
            )}
            <Field
              id="phone"
              label="Phone Number (WhatsApp)"
              type="tel"
              value={phone}
              onChange={setPhone}
              placeholder="07X XXX XXXX"
              required
            />

            <AnimatePresence>
              {error ? (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm leading-5 text-rose-100"
                >
                  {error}
                </motion.div>
              ) : null}
              {info ? (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-100"
                >
                  {info}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Creating account…"
                : campaignTitle
                  ? "Join & Start Reeling"
                  : isArtist
                    ? "Create Artist Studio"
                    : "Join as a Reeler"}
              {!submitting ? (
                <ArrowRight className="size-4" strokeWidth={1.75} />
              ) : null}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="text-[#A5B4FC] hover:underline">
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  minLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs text-slate-400">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#6366F1]/45"
      />
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08090D] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.22), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(16,185,129,0.08), transparent 45%)",
        }}
      />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-8">
        <Link href="/" className="text-sm font-medium tracking-[0.18em]">
          WE REELS
        </Link>
        <Link
          href="/"
          className="text-xs text-slate-400 transition hover:text-white"
        >
          Cancel
        </Link>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-6 pb-16 pt-4 md:px-8">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0E111B]/50 px-6 py-10 text-center text-sm text-slate-400 backdrop-blur-xl">
              Loading signup…
            </div>
          }
        >
          <SignupForm />
        </Suspense>
      </main>
    </div>
  );
}
