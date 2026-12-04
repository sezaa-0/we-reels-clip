"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { AppRole } from "@/lib/auth";
import { signOut } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/auth/redirect";
import {
  avatarUrlFromUser,
  initialsFromName,
} from "@/lib/auth/user-display";
import { useAuthSession } from "@/hooks/useAuthSession";
import type { User } from "@supabase/supabase-js";

const navigation = [
  { label: "Live Campaigns", href: "/campaigns", live: true },
  { label: "How It Works", href: "/how-it-works", live: false },
  { label: "Payout Rates", href: "/payout-rates", live: false },
  { label: "For Artists", href: "/for-artists", live: false },
] as const;

function emailInitial(email: string | null | undefined): string {
  if (!email?.trim()) return "?";
  return email.trim().charAt(0).toUpperCase();
}

function NavbarProfileMenu({
  user,
  role,
}: {
  user: User;
  role: AppRole | null;
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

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

  const email = user.email ?? null;
  const avatarUrl = avatarUrlFromUser(user);
  const initial = email
    ? emailInitial(email)
    : initialsFromName(
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : "U",
      );
  const dashboardHref = dashboardPathForRole(role ?? "creator");

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex max-w-[min(100%,16rem)] items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-left shadow-[0_8px_28px_rgba(0,0,0,0.25)] backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.07]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#6366F1]/20 text-[11px] font-semibold text-[#C7D2FE]">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              width={32}
              height={32}
              className="size-full object-cover"
              unoptimized
            />
          ) : (
            initial
          )}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block truncate text-xs font-medium text-white">
            {email ?? "Account"}
          </span>
        </span>
        <ChevronDown
          className={[
            "size-3.5 shrink-0 text-slate-500 transition",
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
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12]/95 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            role="menu"
          >
            <div className="border-b border-white/[0.06] px-3.5 py-3">
              <p className="truncate text-xs text-slate-400">{email}</p>
            </div>
            <div className="p-1.5">
              <Link
                href={dashboardHref}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-200 transition hover:bg-white/[0.05] hover:text-white"
              >
                <LayoutDashboard className="size-4" strokeWidth={1.75} />
                Dashboard
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200 disabled:opacity-60"
              >
                <LogOut className="size-4" strokeWidth={1.75} />
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function GuestActions({
  onNavigate,
  stacked = false,
}: {
  onNavigate?: () => void;
  stacked?: boolean;
}) {
  return (
    <div className={stacked ? "grid gap-2" : "flex items-center"}>
      <Link
        href="/login"
        onClick={onNavigate}
        className={[
          "whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-all hover:bg-slate-200",
          stacked ? "text-center" : "",
        ].join(" ")}
      >
        Login
      </Link>
    </div>
  );
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { status, user, role } = useAuthSession();
  const isAuthed = status === "authed" && Boolean(user);
  const isLoading = status === "loading";

  useEffect(() => {
    if (!isOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  return (
    <>
      <header
        className="fixed top-4 left-1/2 z-50 flex w-[92%] max-w-7xl -translate-x-1/2 items-center justify-between rounded-full border border-white/10 bg-[#0B0D12]/80 px-6 py-3 shadow-2xl backdrop-blur-xl transition-all duration-300"
        role="banner"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="WE REELS home"
        >
          <span className="text-sm font-semibold tracking-[0.18em] text-white">
            WE{" "}
            <span className="bg-gradient-to-r from-white to-[#A5B4FC] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(99,102,241,0.45)]">
              REELS
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] font-semibold tracking-wider text-slate-300">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[#10B981]" />
            </span>
            <Radio className="size-2.5 text-[#10B981]" aria-hidden="true" />
            LIVE
          </span>
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center lg:flex"
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {item.live ? (
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#10B981]" />
                </span>
              ) : null}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isLoading ? (
            <div
              className="h-9 w-36 rounded-full border border-white/10 bg-white/[0.04]"
              aria-hidden="true"
            />
          ) : isAuthed && user ? (
            <NavbarProfileMenu user={user} role={role} />
          ) : (
            <GuestActions />
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {!isLoading && isAuthed && user ? (
            <NavbarProfileMenu user={user} role={role} />
          ) : null}
          <button
            type="button"
            className="rounded-full p-2 text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
          >
            {isOpen ? (
              <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close menu overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.aside
              id="mobile-navigation-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-20 right-[4%] left-[4%] z-50 overflow-hidden rounded-3xl border border-white/10 bg-[#0B0D12]/95 p-5 shadow-2xl backdrop-blur-xl lg:hidden"
              aria-label="Mobile navigation"
            >
              <nav className="space-y-1">
                {navigation.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    {item.live ? (
                      <span
                        className="size-1.5 rounded-full bg-[#10B981]"
                        aria-hidden="true"
                      />
                    ) : null}
                    {item.label}
                  </Link>
                ))}
              </nav>

              {!isAuthed ? (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <GuestActions
                    stacked
                    onNavigate={() => setIsOpen(false)}
                  />
                </div>
              ) : null}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
