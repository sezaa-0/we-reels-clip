"use client";

import type { Provider, Session, User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";
import { getClientAuthSession } from "@/lib/supabase/auth-session";
import { buildAuthCallbackUrl } from "@/lib/auth/redirect";

export type AppRole = "creator" | "artist" | "admin";

export type ProfileRecord = {
  id: string;
  role: AppRole;
  full_name: string | null;
  whatsapp: string | null;
  bank_details: Record<string, unknown>;
  created_at: string;
};

export type ProfileSeed = {
  role?: Exclude<AppRole, "admin">;
  fullName?: string | null;
  whatsapp?: string | null;
};

function authRedirectUrl(nextPath?: string) {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  return buildAuthCallbackUrl(origin || "http://localhost:3000", nextPath);
}

/** Normalize Sri Lankan / international numbers to E.164 for Supabase phone auth. */
export function normalizeWhatsAppPhone(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";

  const digits = trimmed.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    return `+${digits.slice(1).replace(/\D/g, "")}`;
  }

  const onlyDigits = digits.replace(/\D/g, "");
  if (onlyDigits.startsWith("94") && onlyDigits.length >= 11) {
    return `+${onlyDigits}`;
  }
  if (onlyDigits.startsWith("0") && onlyDigits.length === 10) {
    return `+94${onlyDigits.slice(1)}`;
  }
  if (onlyDigits.length === 9) {
    return `+94${onlyDigits}`;
  }
  return `+${onlyDigits}`;
}

/**
 * Google OAuth sign-in. Pass `role` / profile fields via `data` so the
 * `handle_new_user` trigger can seed `public.profiles`.
 */
export async function signInWithGoogle(options?: {
  nextPath?: string;
  profile?: ProfileSeed;
}) {
  const supabase = createClient();
  const profile = options?.profile;

  return supabase.auth.signInWithOAuth({
    provider: "google" satisfies Provider,
    options: {
      redirectTo: authRedirectUrl(options?.nextPath),
      queryParams: {
        access_type: "offline",
        prompt: "consent",
        // Passed through to signup metadata via Auth redirect handling /
        // ensureProfile after callback (OAuth options omit `data` in this SDK).
        role: profile?.role ?? "creator",
      },
    },
  });
}

/**
 * Send a WhatsApp OTP (requires Twilio WhatsApp channel in Supabase Auth).
 * Falls back cleanly if the phone provider is misconfigured — caller should surface `error`.
 */
export async function signInWithWhatsAppOtp(
  phone: string,
  profile?: ProfileSeed,
) {
  const supabase = createClient();
  const e164 = normalizeWhatsAppPhone(phone);

  if (!e164) {
    return {
      data: { user: null, session: null, messageId: null },
      error: new Error("A valid WhatsApp phone number is required."),
    };
  }

  return supabase.auth.signInWithOtp({
    phone: e164,
    options: {
      channel: "whatsapp",
      shouldCreateUser: true,
      data: {
        role: profile?.role ?? "creator",
        full_name: profile?.fullName ?? undefined,
        whatsapp: e164,
      },
    },
  });
}

/** Verify the WhatsApp / phone OTP and ensure a profiles row exists. */
export async function verifyWhatsAppOtp(
  phone: string,
  token: string,
  profile?: ProfileSeed,
) {
  const supabase = createClient();
  const e164 = normalizeWhatsAppPhone(phone);

  const result = await supabase.auth.verifyOtp({
    phone: e164,
    token: token.trim(),
    type: "sms",
  });

  if (result.error || !result.data.user) {
    return result;
  }

  await ensureProfile({
    role: profile?.role,
    fullName:
      profile?.fullName ??
      (result.data.user.user_metadata?.full_name as string | undefined) ??
      null,
    whatsapp: profile?.whatsapp ?? e164,
  });

  return result;
}

/**
 * Upsert the authenticated user's `profiles` row.
 * Safe to call after Google callback or OTP verification (trigger usually runs first).
 */
export async function ensureProfile(
  seed?: ProfileSeed,
): Promise<{ profile: ProfileRecord | null; error: Error | null }> {
  const supabase = createClient();
  const session = await getClientAuthSession();
  const user = session?.user;

  if (!user) {
    return {
      profile: null,
      error: null,
    };
  }

  const role: Exclude<AppRole, "admin"> =
    seed?.role === "artist" || seed?.role === "creator"
      ? seed.role
      : user.user_metadata?.role === "artist"
        ? "artist"
        : "creator";

  const fullName =
    seed?.fullName ??
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    null;

  const whatsapp =
    seed?.whatsapp ??
    (user.user_metadata?.whatsapp as string | undefined) ??
    user.phone ??
    null;

  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) {
    return { profile: null, error: selectError };
  }

  if (existing) {
    const patch: Partial<ProfileRecord> = {};
    if (fullName && !existing.full_name) patch.full_name = fullName;
    if (whatsapp && !existing.whatsapp) patch.whatsapp = whatsapp;

    if (Object.keys(patch).length === 0) {
      return { profile: existing as ProfileRecord, error: null };
    }

    const { data: updated, error: updateError } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", user.id)
      .select("*")
      .single();

    return {
      profile: (updated as ProfileRecord | null) ?? (existing as ProfileRecord),
      error: updateError,
    };
  }

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      role,
      full_name: fullName,
      whatsapp,
      bank_details: {},
    })
    .select("*")
    .single();

  return {
    profile: created as ProfileRecord | null,
    error: insertError,
  };
}

export async function getSession(): Promise<Session | null> {
  return getClientAuthSession();
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getClientAuthSession();
  return session?.user ?? null;
}

export async function signOut() {
  const supabase = createClient();
  return supabase.auth.signOut();
}
