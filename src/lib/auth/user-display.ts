import type { User } from "@supabase/supabase-js";

import type { AppRole } from "@/lib/auth";

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function avatarUrlFromUser(user: User | null): string | null {
  if (!user) return null;
  const avatar = user.user_metadata?.avatar_url;
  const picture = user.user_metadata?.picture;
  if (typeof avatar === "string" && avatar.trim()) return avatar.trim();
  if (typeof picture === "string" && picture.trim()) return picture.trim();
  return null;
}

export function displayNameFromUser(
  user: User | null,
  profileName?: string | null,
): string {
  if (profileName?.trim()) return profileName.trim();
  if (!user) return "User";

  const fullName = user.user_metadata?.full_name;
  const name = user.user_metadata?.name;
  if (typeof fullName === "string" && fullName.trim()) return fullName.trim();
  if (typeof name === "string" && name.trim()) return name.trim();
  if (user.email) return user.email.split("@")[0] ?? "User";
  return "User";
}

export function roleBadgeLabel(role: AppRole): string {
  if (role === "artist") return "Artist 🎵";
  if (role === "admin") return "Admin";
  return "Creator 🎥";
}
