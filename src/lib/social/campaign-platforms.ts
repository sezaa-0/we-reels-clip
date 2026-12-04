import type {
  CampaignPlatformHandles,
  CampaignTargetPlatform,
} from "@/lib/supabase/types";
import { normalizeArtistMentionHandle } from "@/lib/supabase/types";

export const CAMPAIGN_TARGET_PLATFORMS: readonly {
  id: CampaignTargetPlatform;
  label: string;
  handleLabel: string;
  placeholder: string;
  isUrl?: boolean;
}[] = [
  {
    id: "tiktok",
    label: "TikTok",
    handleLabel: "TikTok handle",
    placeholder: "@your_artist_handle",
  },
  {
    id: "instagram",
    label: "Instagram",
    handleLabel: "Instagram handle",
    placeholder: "@your_artist_handle",
  },
  {
    id: "facebook",
    label: "Facebook",
    handleLabel: "Facebook page link",
    placeholder: "https://www.facebook.com/your-page",
    isUrl: true,
  },
];

export function normalizeSocialHandle(value: string): string {
  return value.trim().replace(/^@+/, "");
}

export function normalizeFacebookUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch {
    return "";
  }
}

export function parseCampaignPlatformHandles(
  value: unknown,
): CampaignPlatformHandles {
  if (!value || typeof value !== "object") return {};
  const record = value as Record<string, unknown>;
  return {
    tiktok:
      typeof record.tiktok === "string" && record.tiktok.trim()
        ? record.tiktok.trim()
        : null,
    instagram:
      typeof record.instagram === "string" && record.instagram.trim()
        ? record.instagram.trim()
        : null,
    facebook:
      typeof record.facebook === "string" && record.facebook.trim()
        ? record.facebook.trim()
        : null,
  };
}

export function parseTargetPlatforms(value: unknown): CampaignTargetPlatform[] {
  if (!Array.isArray(value)) return ["tiktok", "instagram"];
  const allowed: CampaignTargetPlatform[] = ["tiktok", "instagram", "facebook"];
  const parsed = value
    .filter((item): item is CampaignTargetPlatform =>
      typeof item === "string" &&
      allowed.includes(item as CampaignTargetPlatform),
    );
  return parsed.length > 0 ? parsed : ["tiktok", "instagram"];
}

export function formatPlatformMention(
  platform: CampaignTargetPlatform,
  handles: CampaignPlatformHandles,
): string | null {
  if (platform === "tiktok") {
    const handle = handles.tiktok;
    if (!handle) return null;
    return normalizeArtistMentionHandle(handle) ?? `@${normalizeSocialHandle(handle)}`;
  }
  if (platform === "instagram") {
    const handle = handles.instagram;
    if (!handle) return null;
    const clean = normalizeSocialHandle(handle);
    return clean ? `@${clean}` : null;
  }
  const url = handles.facebook;
  if (!url) return null;
  return url;
}

export function getMentionForCreatorPlatform(
  creatorPlatform: "tiktok" | "instagram" | "facebook",
  targetPlatforms: CampaignTargetPlatform[],
  handles: CampaignPlatformHandles,
): string | null {
  const map: Record<
    "tiktok" | "instagram" | "facebook",
    CampaignTargetPlatform
  > = {
    tiktok: "tiktok",
    instagram: "instagram",
    facebook: "facebook",
  };
  const target = map[creatorPlatform];
  if (!targetPlatforms.includes(target)) return null;
  return formatPlatformMention(target, handles);
}

export function primaryArtistMentionHandle(
  targetPlatforms: CampaignTargetPlatform[],
  handles: CampaignPlatformHandles,
): string | null {
  for (const platform of targetPlatforms) {
    const mention = formatPlatformMention(platform, handles);
    if (mention && platform !== "facebook") return mention;
  }
  return null;
}

export function campaignPlatformHandlesFromProfile(profile: {
  tiktok_handle?: string | null;
  instagram_handle?: string | null;
  facebook_url?: string | null;
}): CampaignPlatformHandles {
  return {
    tiktok: profile.tiktok_handle
      ? normalizeArtistMentionHandle(profile.tiktok_handle) ??
        `@${normalizeSocialHandle(profile.tiktok_handle)}`
      : null,
    instagram: profile.instagram_handle
      ? `@${normalizeSocialHandle(profile.instagram_handle)}`
      : null,
    facebook: profile.facebook_url?.trim() || null,
  };
}

export function hasPlatformHandle(
  platform: CampaignTargetPlatform,
  handles: CampaignPlatformHandles,
): boolean {
  if (platform === "tiktok") return Boolean(handles.tiktok?.trim());
  if (platform === "instagram") return Boolean(handles.instagram?.trim());
  return Boolean(handles.facebook?.trim());
}
