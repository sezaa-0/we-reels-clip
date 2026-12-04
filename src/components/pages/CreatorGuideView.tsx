"use client";

import {
  DocHero,
  DocShell,
  GuideSection,
} from "@/components/pages/doc-shared";
import { Reveal } from "@/components/pages/explainer-shared";
import {
  ArrowRight,
  Banknote,
  ShieldCheck,
  TrendingUp,
  Video,
} from "lucide-react";
import Link from "next/link";

export function CreatorGuideView() {
  return (
    <DocShell>
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 35% at 50% -5%, rgba(99,102,241,0.16), transparent)",
          }}
        />
        <DocHero
          eyebrow="Creator guide"
          title="How to succeed as a WE REELS creator"
          description="A practical masterclass for Sri Lankan reelers — from picking the right campaign to getting paid for verified organic views."
        />

        <main className="relative mx-auto max-w-4xl space-y-14 px-6 pb-28 sm:px-8">
          <GuideSection
            id="choosing"
            icon={TrendingUp}
            title="Choosing the Right Campaign"
          >
            <p>
              Not every track will fit your audience. Open Live Campaigns and
              compare RPM, remaining budget, and required platforms before you
              film. A slightly lower rate on a song your followers love often
              outperforms a high RPM track that feels forced.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>Match the genre and mood to your usual content style.</li>
              <li>
                Prefer campaigns with clear hashtags and artist mention handles
                so submissions are not rejected.
              </li>
              <li>
                Check whether TikTok, Instagram, or Facebook is required — only
                submit from a verified page on an allowed platform.
              </li>
            </ul>
            <p>
              Tip: Start with one campaign, learn the verification flow, then
              scale to multiple tracks once your first submission is approved.
            </p>
          </GuideSection>

          <GuideSection
            id="viral"
            icon={Video}
            title="Best Practices for Viral Reels"
          >
            <p>
              WE REELS does not script your creativity. Your job is to make a
              video people finish watching — using the campaign audio clearly
              and keeping the post public.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Hook in the first second: face, motion, or text that stops the
                scroll.
              </li>
              <li>
                Keep the artist audio audible for most of the clip. Heavy mute
                or drown-outs fail fingerprint checks.
              </li>
              <li>
                Use native captions and the mandatory hashtags / tags listed in
                the campaign guidelines.
              </li>
              <li>
                Post when your audience is active. One strong public reel beats
                five private drafts.
              </li>
            </ul>
            <p>
              Authenticity travels further on TikTok and Instagram than
              overproduced ads. Treat the campaign sound like a creative
              constraint, not a commercial read.
            </p>
          </GuideSection>

          <GuideSection
            id="verification"
            icon={ShieldCheck}
            title="Understanding the View Verification System"
          >
            <p>
              After you paste your published URL into the Creator Dashboard, our
              systems verify that the link is public, the campaign audio
              matches, and views are organic. Bot traffic, loop exploits, and
              purchased engagement are filtered out so artists only pay for real
              reach — and you only earn on fair views.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Status may show pending, approved, hold, or rejected. Rejected
                clips include a reason when available.
              </li>
              <li>
                Keep the post live for the tracking window. Deleting or
                privatizing mid-campaign can pause earnings.
              </li>
              <li>
                Only submit from a verified WE REELS page linked to your
                account. Unverified pages cannot earn.
              </li>
            </ul>
            <p>
              If views look stuck, confirm the post is public, the correct audio
              is used, and your page verification is still active — then contact
              support with the clip URL and campaign name.
            </p>
          </GuideSection>

          <GuideSection
            id="payouts"
            icon={Banknote}
            title="Payout FAQs"
          >
            <p>
              Earnings accumulate in your WE REELS wallet as verified views
              grow. When you reach the minimum withdrawal (Rs. 1,000), you can
              request a transfer to a Sri Lankan bank account on file.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Processing typically takes 1–3 business days after approval.
              </li>
              <li>
                Double-check bank details before your first withdrawal —
                incorrect accounts delay payouts.
              </li>
              <li>
                Campaign CPM and tier bonuses determine effective rates. Use the
                Payout Rates calculator for estimates.
              </li>
              <li>
                Fraudulent activity can void pending earnings and suspend
                accounts under our fair-play policy.
              </li>
            </ul>
          </GuideSection>

          <Reveal>
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] px-6 py-10 text-center backdrop-blur-xl sm:px-10">
              <h3 className="text-xl font-semibold text-white">
                Ready to put this into practice?
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                Browse live campaigns, join as a creator, and start earning from
                the views you already know how to create.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/campaigns"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-slate-200"
                >
                  Browse campaigns
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/signup?role=creator"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
                >
                  Join as a creator
                </Link>
              </div>
            </div>
          </Reveal>
        </main>
      </div>
    </DocShell>
  );
}
