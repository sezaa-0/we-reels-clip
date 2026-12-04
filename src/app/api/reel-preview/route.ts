import { NextResponse } from "next/server";

import {
  buildReelPreview,
  isSupportedReelUrl,
} from "@/lib/social/reel-preview";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url")?.trim();

  if (!url) {
    return NextResponse.json(
      { ok: false, error: "url parameter is required" },
      { status: 400 },
    );
  }

  if (!isSupportedReelUrl(url)) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid TikTok or Instagram Reel URL." },
      { status: 400 },
    );
  }

  try {
    const preview = await buildReelPreview(url);
    if (!preview) {
      return NextResponse.json(
        { ok: false, error: "Could not parse reel URL." },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, preview });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Preview fetch failed",
      },
      { status: 500 },
    );
  }
}
