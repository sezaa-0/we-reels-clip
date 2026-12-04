"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  DASHBOARD_LOGIN_MESSAGE,
  resolveDashboardAuthStatus,
  type AuthGateStatus,
} from "@/lib/supabase/auth-session";

export function useDashboardAuth(message = DASHBOARD_LOGIN_MESSAGE) {
  const pathname = usePathname();
  const [status, setStatus] = useState<AuthGateStatus>("loading");

  useEffect(() => {
    let active = true;
    void resolveDashboardAuthStatus().then((next) => {
      if (active) setStatus(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const loginHref = `/login?next=${encodeURIComponent(pathname || "/")}`;

  return { status, loginHref, message };
}

export function DashboardAuthLoading({
  label = "Checking your session…",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08090D] px-6 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 px-8 py-10 text-center backdrop-blur-xl">
        <p className="text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase">
          WE REELS
        </p>
        <p className="mt-4 text-sm text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function DashboardLoginRequired({
  loginHref,
  message,
  title = "Sign in required",
}: {
  loginHref: string;
  message: string;
  title?: string;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08090D] px-6 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.07] bg-[#0E111B]/50 px-8 py-10 text-center backdrop-blur-xl">
        <p className="text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase">
          WE REELS
        </p>
        <h1 className="mt-4 text-2xl font-medium tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">{message}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={loginHref}
            className="inline-flex items-center justify-center rounded-2xl bg-[#6366F1] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#7375F5]"
          >
            Log in / Sign up
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl border border-white/[0.08] px-5 py-3 text-sm text-slate-300 transition hover:border-white/15 hover:text-white"
          >
            Back to home
          </Link>
        </div>
        {process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true" ? (
          <p className="mt-6 text-[11px] text-slate-500">
            Dev mode: set{" "}
            <code className="text-slate-400">NEXT_PUBLIC_DEV_BYPASS_AUTH=true</code>{" "}
            to preview dashboards without signing in.
          </p>
        ) : null}
      </div>
    </div>
  );
}
