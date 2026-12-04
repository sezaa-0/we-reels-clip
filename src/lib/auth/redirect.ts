import type { User } from "@supabase/supabase-js";

import type { AppRole } from "@/lib/auth";

export function resolveRoleFromUser(
  user: User,
  profileRole?: string | null,
): AppRole {
  if (
    profileRole === "admin" ||
    profileRole === "artist" ||
    profileRole === "creator"
  ) {
    return profileRole;
  }

  const metaRole = user.user_metadata?.role;
  if (
    metaRole === "admin" ||
    metaRole === "artist" ||
    metaRole === "creator"
  ) {
    return metaRole;
  }

  return "creator";
}

export function dashboardPathForRole(role: AppRole): string {
  if (role === "admin") return "/admin";
  if (role === "artist") return "/dashboard/artist";
  return "/dashboard/creator";
}

function isSafeInternalPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  if (path.startsWith("/auth/")) return null;
  return path;
}

export function resolvePostAuthRedirect(
  user: User,
  options?: {
    profileRole?: string | null;
    nextPath?: string | null;
  },
): string {
  const safeNext = isSafeInternalPath(options?.nextPath);
  if (safeNext) return safeNext;

  const role = resolveRoleFromUser(user, options?.profileRole);

  const campaignSlug =
    typeof user.user_metadata?.campaign_slug === "string"
      ? user.user_metadata.campaign_slug.trim()
      : "";
  if (role === "creator" && campaignSlug) {
    return `/dashboard/creator?campaign=${encodeURIComponent(campaignSlug)}`;
  }

  return dashboardPathForRole(role);
}

export function buildAuthCallbackUrl(origin: string, nextPath?: string): string {
  const url = new URL("/auth/callback", origin);
  const safeNext = isSafeInternalPath(nextPath);
  if (safeNext) url.searchParams.set("next", safeNext);
  return url.toString();
}
