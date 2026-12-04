"use client";

import {
  DocHero,
  DocShell,
  GuideSection,
} from "@/components/pages/doc-shared";
import { Reveal } from "@/components/pages/explainer-shared";
import {
  ArrowRight,
  AudioLines,
  BarChart3,
  Copyright,
  Wallet,
} from "lucide-react";
import Link from "next/link";

export function ArtistGuideView() {
  return (
    <DocShell className="bg-[#0b0f19]">
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 35% at 50% -5%, rgba(99,102,241,0.2), transparent), radial-gradient(ellipse 35% 25% at 90% 15%, rgba(16,185,129,0.08), transparent)",
          }}
        />
        <DocHero
          eyebrow="Artist guide"
          title="Maximize ROI on every campaign"
          description="How labels and independent artists in Sri Lanka turn a short audio snippet into nationwide organic reach — with full budget control."
        />

        <main className="relative mx-auto max-w-4xl space-y-14 px-6 pb-28 sm:px-8">
          <GuideSection
            id="snippet"
            icon={AudioLines}
            title="Selecting the perfect 15–30s audio snippet"
          >
            <p>
              Creators need a hook, not a full master. Choose a 15–30 second cut
              that carries the melodic or lyrical moment listeners will remember
              — chorus entry, drop, or signature phrase.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Lead with energy in the first two seconds so Reels do not feel
                empty on mute-autoplay previews.
              </li>
              <li>
                Avoid long intros. If your hit starts at 0:42, start the snippet
                there.
              </li>
              <li>
                Confirm you hold the rights (or a clear licence) to promote that
                excerpt on social platforms.
              </li>
            </ul>
            <p>
              In Artist Studio, upload the stream/snippet link and set mandatory
              hashtags plus the handles creators must tag on each platform.
            </p>
          </GuideSection>

          <GuideSection
            id="budget"
            icon={Wallet}
            title="Setting your budget for maximum reach"
          >
            <p>
              Budget determines how many verified views your campaign can fund
              at the package CPM. Larger pools attract more creators and sustain
              momentum after the first wave of posts.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Start with a test budget if you are new, then scale once you see
                which creators and formats convert.
              </li>
              <li>
                Higher CPM packages fill faster and often attract stronger
                creators — balance rate vs. total view volume.
              </li>
              <li>
                Unspent budget remains associated with your campaign until
                views are verified; you pay for authentic reach, not vanity
                metrics.
              </li>
            </ul>
            <p>
              After uploading your bank slip for review, campaigns go live once
              payment is approved. Keep your payment reference clear to avoid
              delays.
            </p>
          </GuideSection>

          <GuideSection
            id="analytics"
            icon={BarChart3}
            title="Tracking your dashboard analytics"
          >
            <p>
              Artist Studio shows active campaigns, verified views, submissions,
              and budget burn in one place. Use it to decide when to boost
              budget, pause underperforming creatives, or brief creators with
              clearer guidelines.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Review clip submissions for brand safety and guideline
                compliance.
              </li>
              <li>
                Watch platform mix — TikTok vs Instagram vs Facebook — to see
                where your audio travels.
              </li>
              <li>
                Export label reports when you need stakeholder-ready summaries
                of spend and reach.
              </li>
            </ul>
          </GuideSection>

          <GuideSection
            id="rights"
            icon={Copyright}
            title="Content rights and usage"
          >
            <p>
              By launching a campaign you represent that you control (or are
              licensed for) the audio you upload. Creators receive a limited
              right to use that snippet in campaign-related social posts for
              the duration of the campaign.
            </p>
            <ul className="space-y-2 border-l border-white/10 pl-4">
              <li>
                Set clear content guidelines (family-friendly, no political
                misuse, lyric restrictions) so creators stay on-brief.
              </li>
              <li>
                Reject or flag clips that violate brand integrity — WE REELS
                supports fair review workflows.
              </li>
              <li>
                Do not upload uncleared covers, uncleared samples, or tracks you
                cannot commercially promote.
              </li>
            </ul>
            <p>
              For detailed contractual terms, see our Terms of Service. For
              data handling of your studio account, see the Privacy Policy.
            </p>
          </GuideSection>

          <Reveal>
            <div className="rounded-3xl border border-[#6366F1]/25 bg-[#6366F1]/[0.08] px-6 py-10 text-center backdrop-blur-xl sm:px-10">
              <h3 className="text-xl font-semibold text-white">
                Launch with confidence
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                Create your Artist Studio, upload a snippet, set a budget, and
                let verified creators carry your sound across Sri Lanka.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signup?role=artist"
                  className="inline-flex items-center gap-2 rounded-full bg-[#6366F1] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_36px_rgba(99,102,241,0.35)] transition hover:bg-[#7375F5]"
                >
                  Launch your campaign
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/for-artists"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
                >
                  Why artists choose WE REELS
                </Link>
              </div>
            </div>
          </Reveal>
        </main>
      </div>
    </DocShell>
  );
}
