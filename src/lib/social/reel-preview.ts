export type ReelPlatform = "tiktok" | "instagram";

export type ParsedReelUrl = {
  platform: ReelPlatform;
  handle: string | null;
  videoId: string | null;
  canonicalUrl: string;
  embedUrl: string | null;
};

export type ReelPreviewMeta = {
  platform: ReelPlatform;
  handle: string | null;
  videoId: string | null;
  authorName: string | null;
  title: string | null;
  thumbnailUrl: string | null;
  embedUrl: string | null;
  canonicalUrl: string;
};

export function isSupportedReelUrl(raw: string): boolean {
  return parseReelUrl(raw) !== null;
}

export function parseReelUrl(raw: string): ParsedReelUrl | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host.includes("tiktok.com") || host === "vm.tiktok.com") {
      const videoMatch = parsed.pathname.match(/\/video\/(\d+)/);
      const handleMatch = parsed.pathname.match(/@([^/]+)/);
      const videoId = videoMatch?.[1] ?? null;
      return {
        platform: "tiktok",
        handle: handleMatch?.[1] ?? null,
        videoId,
        canonicalUrl: parsed.href,
        embedUrl: videoId
          ? `https://www.tiktok.com/embed/v2/${videoId}`
          : null,
      };
    }

    if (host.includes("instagram.com") || host.includes("instagr.am")) {
      const segments = parsed.pathname.split("/").filter(Boolean);
      const reelIndex = segments.findIndex((s) =>
        ["reel", "reels", "p"].includes(s.toLowerCase()),
      );
      const videoId =
        reelIndex >= 0 ? (segments[reelIndex + 1] ?? null) : null;
      const first = segments[0] ?? null;
      const handle =
        first &&
        !["reel", "reels", "p", "tv"].includes(first.toLowerCase())
          ? first
          : null;

      return {
        platform: "instagram",
        handle,
        videoId,
        canonicalUrl: parsed.href,
        embedUrl: videoId
          ? `https://www.instagram.com/reel/${videoId}/embed`
          : null,
      };
    }
  } catch {
    return null;
  }

  return null;
}

async function fetchOEmbedMeta(
  parsed: ParsedReelUrl,
): Promise<Partial<ReelPreviewMeta>> {
  const endpoints: string[] =
    parsed.platform === "tiktok"
      ? [
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}`,
        ]
      : [
          `https://api.instagram.com/oembed?omitscript=true&url=${encodeURIComponent(parsed.canonicalUrl)}`,
        ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      });
      if (!response.ok) continue;

      const payload = (await response.json()) as Record<string, unknown>;
      const authorUrl =
        typeof payload.author_url === "string" ? payload.author_url : null;
      let handle = parsed.handle;
      if (authorUrl) {
        const fromAuthor = parseReelUrl(authorUrl);
        if (fromAuthor?.handle) handle = fromAuthor.handle;
      }

      return {
        authorName:
          typeof payload.author_name === "string"
            ? payload.author_name
            : null,
        title:
          typeof payload.title === "string" ? payload.title : null,
        thumbnailUrl:
          typeof payload.thumbnail_url === "string"
            ? payload.thumbnail_url
            : null,
        handle,
      };
    } catch {
      // Try next endpoint or fall back to parsed URL metadata.
    }
  }

  return {};
}

export async function buildReelPreview(rawUrl: string): Promise<ReelPreviewMeta | null> {
  const parsed = parseReelUrl(rawUrl);
  if (!parsed) return null;

  const oembed = await fetchOEmbedMeta(parsed);

  return {
    platform: parsed.platform,
    handle: oembed.handle ?? parsed.handle,
    videoId: parsed.videoId,
    authorName: oembed.authorName ?? null,
    title: oembed.title ?? null,
    thumbnailUrl: oembed.thumbnailUrl ?? null,
    embedUrl: parsed.embedUrl,
    canonicalUrl: parsed.canonicalUrl,
  };
}

export function formatReelHandle(
  platform: ReelPlatform,
  handle: string | null,
): string | null {
  if (!handle) return null;
  const clean = handle.replace(/^@+/, "");
  return platform === "tiktok" ? `@${clean}` : `@${clean}`;
}
