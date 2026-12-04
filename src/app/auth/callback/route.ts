import { NextResponse } from "next/server";

import { resolvePostAuthRedirect } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";

function redirectTo(request: Request, path: string) {
  const { origin } = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (isLocalEnv) {
    return NextResponse.redirect(`${origin}${path}`);
  }

  if (forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}${path}`);
  }

  return NextResponse.redirect(`${origin}${path}`);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");
  const tokenHash = searchParams.get("token_hash");
  const otpType = searchParams.get("type");

  const supabase = await createClient();

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.session?.user) {
      return redirectTo(
        request,
        `/signup?error=${encodeURIComponent(
          error?.message ?? "Email verification failed.",
        )}`,
      );
    }

    const user = data.session.user;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      const role =
        user.user_metadata?.role === "artist" ? "artist" : "creator";
      const fullName =
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        null;
      const phoneNumber =
        (user.user_metadata?.whatsapp as string | undefined) ??
        user.phone ??
        null;

      await supabase.from("profiles").upsert({
        id: user.id,
        role,
        full_name: fullName,
        phone_number: phoneNumber,
        bank_details: {},
      });
    }

    const destination = resolvePostAuthRedirect(user, {
      profileRole: profile?.role,
      nextPath: next,
    });

    return redirectTo(request, destination);
  }

  if (tokenHash && otpType) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: otpType as "signup" | "email" | "recovery" | "invite" | "magiclink",
    });

    if (error || !data.session?.user) {
      return redirectTo(
        request,
        `/signup?error=${encodeURIComponent(
          error?.message ?? "Email verification failed.",
        )}`,
      );
    }

    const user = data.session.user;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    const destination = resolvePostAuthRedirect(user, {
      profileRole: profile?.role,
      nextPath: next,
    });

    return redirectTo(request, destination);
  }

  return redirectTo(
    request,
    `/signup?error=${encodeURIComponent("Missing verification code.")}`,
  );
}
