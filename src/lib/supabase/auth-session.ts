"use client";

import type { Session } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

export const DASHBOARD_LOGIN_MESSAGE =
  "Please log in to access your dashboard.";

export type AuthGateStatus = "loading" | "authed" | "guest";

export function isAuthSessionMissing(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === "object" &&
          error !== null &&
          "message" in error
        ? String((error as { message: unknown }).message)
        : String(error ?? "");
  return msg.toLowerCase().includes("auth session missing");
}

export function isDevAuthBypassEnabled(): boolean {
  return process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
}

/**
 * Reads the browser session without calling `getUser()` (avoids "Auth session missing!").
 */
export async function getClientAuthSession(): Promise<Session | null> {
  const supabase = createClient();
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error && !isAuthSessionMissing(error)) {
      console.warn("[auth.getSession]", error.message);
    }
    return data.session ?? null;
  } catch (err) {
    if (!isAuthSessionMissing(err)) {
      console.warn("[auth.getSession]", err);
    }
    return null;
  }
}

export async function resolveDashboardAuthStatus(): Promise<AuthGateStatus> {
  if (isDevAuthBypassEnabled()) {
    return "authed";
  }
  const session = await getClientAuthSession();
  return session?.user ? "authed" : "guest";
}
