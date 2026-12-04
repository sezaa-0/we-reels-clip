import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { AppRole } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/auth/redirect";
import { getSupabaseEnv } from "@/lib/supabase/env";

function roleFromMetadata(value: unknown): AppRole | null {
  if (value === "admin" || value === "artist" || value === "creator") {
    return value;
  }
  return null;
}

function roleFromProfile(value: string | null | undefined): AppRole | null {
  if (value === "admin" || value === "artist" || value === "creator") {
    return value;
  }
  return null;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isDashboard = pathname.startsWith("/dashboard");
  const isAdmin = pathname.startsWith("/admin");
  const isProtected = isDashboard || isAdmin;

  if (isProtected && !user) {
    if (process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
      return response;
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isDashboard || isAdmin)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    // Prefer auth metadata role (signup / OAuth), fall back to profiles.role.
    const role =
      roleFromMetadata(user.user_metadata?.role) ??
      roleFromProfile(profile?.role) ??
      "creator";

    if (pathname.startsWith("/dashboard/creator") && role === "artist") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/dashboard/artist";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    if (pathname.startsWith("/dashboard/artist") && role === "creator") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/dashboard/creator";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    if (pathname === "/dashboard" || pathname === "/dashboard/") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = dashboardPathForRole(role);
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    if (isAdmin && role !== "admin") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = dashboardPathForRole(role);
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*", "/admin/:path*"],
};
