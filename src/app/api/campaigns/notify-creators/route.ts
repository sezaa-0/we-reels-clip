import { NextResponse } from "next/server";

import { createServiceClient } from "@/lib/supabase/admin";
import { sendNewCampaignAlertToCreators } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  songTitle?: string;
  cpmRate?: number;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const songTitle = body.songTitle?.trim();
  const cpmRate = Number(body.cpmRate);
  if (!songTitle || !Number.isFinite(cpmRate) || cpmRate <= 0) {
    return NextResponse.json(
      { ok: false, error: "songTitle and cpmRate are required" },
      { status: 400 },
    );
  }

  let supabase;
  try {
    supabase = createServiceClient();
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Service client unavailable",
      },
      { status: 500 },
    );
  }

  const { data: creators, error } = await supabase
    .from("profiles")
    .select("phone_number")
    .eq("role", "creator")
    .not("phone_number", "is", null);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const phoneNumbers = (creators ?? [])
    .map((row) => row.phone_number)
    .filter((phone): phone is string => Boolean(phone && phone.trim()));

  const results = [];
  for (const phoneNumber of phoneNumbers) {
    results.push(
      await sendNewCampaignAlertToCreators(phoneNumber, songTitle, cpmRate),
    );
  }

  return NextResponse.json({
    ok: true,
    sent: results.length,
    results,
  });
}
