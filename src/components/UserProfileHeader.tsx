"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Home, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { AppRole } from "@/lib/auth";
import { signOut } from "@/lib/auth";
import {
  avatarUrlFromUser,
  displayNameFromUser,
  initialsFromName,
  roleBadgeLabel,
} from "@/lib/auth/user-display";
import { resolveRoleFromUser } from "@/lib/auth/redirect";
import { fetchMyProfile } from "@/lib/supabase/queries";
import { getClientAuthSession } from "@/lib/supabase/auth-session";

type ProfileState = {
  name: string;
  email: string | null;
  avatarUrl: string | null;
  initials: string;
  role: AppRole;
};

export function UserProfileHeader({
  showHomeLink = true,
}: {
  showHomeLink?: boolean;
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [profile, setProfile] = useState<ProfileState | null>(null);

  const loadProfile = useCallback(async () => {
    const session = await getClientAuthSession();
    const user = session?.user;
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const profileResult = await fetchMyProfile();
    const profileRow = profileResult.data;
    const name = displayNameFromUser(user, profileRow?.full_name);
    const role = resolveRoleFromUser(user, profileRow?.role);

    setProfile({
      name,
      email: user.email ?? null,
      avatarUrl: avatarUrlFromUser(user),
      initials: initialsFromName(name),
      role,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  }

  if (loading) {
    return (
      <div
        className="h-11 w-[min(100%,13rem)] rounded-2xl border border-white/[0.07] bg-[#0E111B]/50 backdrop-blur-xl"
        aria-hidden="true"
      />
    );
  }

  if (!profile) return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex max-w-[min(100%,16rem)] items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0E111B]/55 px-3 py-2 text-left shadow-[0_8px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl transition hover:border-white/15"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#6366F1]/20 text-[11px] font-semibold text-[#C7D2FE]">
          {profile.avatarUrl ? (
            <Image
              src={profile.avatarUrl}
              alt=""
              width={36}
              height={36}
              className="size-full object-cover"
              unoptimized
            />
          ) : (
            profile.initials
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium tracking-tight text-white">
            {profile.name}
          </span>
          <span className="block truncate text-[10px] text-slate-500">
            {profile.email ?? roleBadgeLabel(profile.role)}
          </span>
        </span>
        <ChevronDown
          className={[
            "size-4 shrink-0 text-slate-500 transition",
            open ? "rotate-180" : "",
          ].join(" ")}
          strokeWidth={1.75}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,18rem)] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E111B]/90 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            role="menu"
          >
            <div className="border-b border-white/[0.06] px-4 py-4">
              <div className="flex items-center gap-3">
                <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#6366F1]/20 text-xs font-semibold text-[#C7D2FE]">
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="size-full object-cover"
                      unoptimized
                    />
                  ) : (
                    profile.initials
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {profile.name}
                  </p>
                  {profile.email ? (
                    <p className="truncate text-xs text-slate-400">
                      {profile.email}
                    </p>
                  ) : null}
                  <span className="mt-1 inline-flex rounded-full border border-[#6366F1]/30 bg-[#6366F1]/15 px-2 py-0.5 text-[10px] font-mono tracking-[0.12em] text-[#C7D2FE] uppercase">
                    {roleBadgeLabel(profile.role)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2">
              {showHomeLink ? (
                <Link
                  href="/"
                  role="menuitem"
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                  onClick={() => setOpen(false)}
                >
                  <Home className="size-4" strokeWidth={1.75} />
                  Back to home
                </Link>
              ) : null}
              <button
                type="button"
                role="menuitem"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200 disabled:opacity-60"
              >
                <LogOut className="size-4" strokeWidth={1.75} />
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
