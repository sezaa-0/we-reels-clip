import {
  PLATFORM_FEE_PERCENTAGE,
  platformFeeAmount,
  netPayoutAmount,
} from "@/lib/supabase/types";

export type VideoPlatform = "tiktok" | "instagram" | "facebook" | "unknown";

export type ViewFetchResult = {
  platform: VideoPlatform;
  views: number | null;
  source: "oembed" | "scraper" | "unchanged" | "failed";
  error?: string;
};

const BROWSER_UA =
  "Mozilla/5.0 (compatible; WE-REELS-ViewSync/1.0; +https://we-reels.lk)";

export function detectVideoPlatform(videoUrl: string): VideoPlatform {
  try {
    const host = new URL(videoUrl).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("tiktok.com") || host === "vm.tiktok.com") return "tiktok";
    if (host.includes("instagram.com") || host.includes("instagr.am")) {
      return "instagram";
    }
    if (
      host.includes("facebook.com") ||
      host.includes("fb.watch") ||
      host.includes("fb.com")
    ) {
      return "facebook";
    }
  } catch {
    return "unknown";
  }
  return "unknown";
}

export function calcGrossEarnings(views: number, cpmRate: number) {
  return (Math.max(0, views) / 1000) * Math.max(0, cpmRate);
}

export function calcEarningsBreakdown(views: number, cpmRate: number) {
  const gross = calcGrossEarnings(views, cpmRate);
  const platformFee = platformFeeAmount(gross);
  const net = netPayoutAmount(gross);
  return {
    gross_earnings: roundMoney(gross),
    platform_fee: roundMoney(platformFee),
    net_payout: roundMoney(net),
    fee_percent: PLATFORM_FEE_PERCENTAGE,
  };
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function parseCompactCount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  const match = cleaned.match(/^([\d.]+)\s*([KMB])?$/i);
  if (!match) {
    const digits = cleaned.replace(/[^\d]/g, "");
    if (!digits) return null;
    return Number(digits);
  }
  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;
  const suffix = (match[2] || "").toUpperCase();
  if (suffix === "K") return Math.round(base * 1_000);
  if (suffix === "M") return Math.round(base * 1_000_000);
  if (suffix === "B") return Math.round(base * 1_000_000_000);
  return Math.round(base);
}

function extractViewsFromHtml(html: string): number | null {
  const patterns: RegExp[] = [
    /"playCount"\s*:\s*"?(\d+)"?/i,
    /"play_count"\s*:\s*"?(\d+)"?/i,
    /"videoViewCount"\s*:\s*"?(\d+)"?/i,
    /"video_view_count"\s*:\s*"?(\d+)"?/i,
    /"viewCount"\s*:\s*"?(\d+)"?/i,
    /"view_count"\s*:\s*"?(\d+)"?/i,
    /"views"\s*:\s*"?(\d+)"?/i,
    /content="([\d,.]+[KMB]?)\s*views"/i,
    /([\d,.]+[KMB]?)\s*views/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (!match?.[1]) continue;
    const parsed = parseCompactCount(match[1]);
    if (parsed !== null && parsed >= 0) return parsed;
  }
  return null;
}

async function fetchOEmbedViews(
  videoUrl: string,
  platform: VideoPlatform,
): Promise<number | null> {
  const endpoints: string[] = [];
  if (platform === "tiktok") {
    endpoints.push(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(videoUrl)}`,
    );
  } else if (platform === "instagram") {
    endpoints.push(
      `https://api.instagram.com/oembed?omitscript=true&url=${encodeURIComponent(videoUrl)}`,
    );
  } else if (platform === "facebook") {
    endpoints.push(
      `https://www.facebook.com/plugins/video/oembed.json?url=${encodeURIComponent(videoUrl)}`,
    );
  }

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        headers: { "User-Agent": BROWSER_UA, Accept: "application/json" },
        signal: AbortSignal.timeout(12_000),
        cache: "no-store",
      });
      if (!response.ok) continue;
      const payload = (await response.json()) as Record<string, unknown>;

      const candidates = [
        payload.play_count,
        payload.view_count,
        payload.video_view_count,
        payload.views,
        (payload.author_meta as Record<string, unknown> | undefined)?.views,
      ];

      for (const value of candidates) {
        if (typeof value === "number" && Number.isFinite(value)) {
          return Math.max(0, Math.floor(value));
        }
        if (typeof value === "string") {
          const parsed = parseCompactCount(value);
          if (parsed !== null) return parsed;
        }
      }

      // Some oEmbed HTML snippets embed counts.
      if (typeof payload.html === "string") {
        const fromHtml = extractViewsFromHtml(payload.html);
        if (fromHtml !== null) return fromHtml;
      }
    } catch {
      // Try next endpoint / fallback scraper.
    }
  }

  return null;
}

async function scrapePageViews(videoUrl: string): Promise<number | null> {
  try {
    const response = await fetch(videoUrl, {
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const html = await response.text();
    return extractViewsFromHtml(html);
  } catch {
    return null;
  }
}

/**
 * Resolve latest public view count for a clip URL.
 * Order: oEmbed parser → HTML scraper → fail (caller keeps previous views).
 */
export async function fetchUpdatedViewCount(
  videoUrl: string,
): Promise<ViewFetchResult> {
  const platform = detectVideoPlatform(videoUrl);
  if (platform === "unknown") {
    return {
      platform,
      views: null,
      source: "failed",
      error: "Unsupported video platform URL",
    };
  }

  const oembedViews = await fetchOEmbedViews(videoUrl, platform);
  if (oembedViews !== null) {
    return { platform, views: oembedViews, source: "oembed" };
  }

  const scrapedViews = await scrapePageViews(videoUrl);
  if (scrapedViews !== null) {
    return { platform, views: scrapedViews, source: "scraper" };
  }

  return {
    platform,
    views: null,
    source: "failed",
    error: "Unable to resolve view count from oEmbed or page scrape",
  };
}
