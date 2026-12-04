"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  ExplainerShell,
  Reveal,
  fadeUp,
  stagger,
} from "@/components/pages/explainer-shared";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Flame,
  LayoutDashboard,
  Music2,
  Radio,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

function TikTokGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15Z" />
    </svg>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
    </svg>
  );
}

const platforms = [
  { label: "TikTok", Icon: TikTokGlyph },
  { label: "Instagram Reels", Icon: InstagramGlyph },
  { label: "Facebook Reels", Icon: FacebookGlyph },
] as const;

const rippleSteps = [
  {
    number: "01",
    title: "You Upload the Spark",
    description:
      "Upload a 15–30s audio snippet of your song and set a campaign budget. That clip becomes the spark every creator will use.",
    icon: Upload,
    accent: "text-sky-300",
    glow: "shadow-[0_0_36px_rgba(56,189,248,0.25)]",
  },
  {
    number: "02",
    title: "Creators Take Over",
    description:
      "Hundreds of verified micro-influencers pick your track and film custom Reels — dance, comedy, storytelling — all tagged to your audio.",
    icon: Users,
    accent: "text-indigo-300",
    glow: "shadow-[0_0_36px_rgba(99,102,241,0.3)]",
  },
  {
    number: "03",
    title: "Algorithms Catch Fire",
    description:
      "When 50+ videos use the same audio in a day, TikTok & Instagram algorithms flag it as Trending Audio and push it further into For You feeds.",
    icon: Flame,
    accent: "text-emerald-300",
    glow: "shadow-[0_0_36px_rgba(16,185,129,0.28)]",
  },
  {
    number: "04",
    title: "Massive Organic Reach",
    description:
      "Millions of casual listeners hear your song on their feeds, Shazam it, and search for it on Spotify and YouTube — without a single bot view.",
    icon: Radio,
    accent: "text-cyan-300",
    glow: "shadow-[0_0_36px_rgba(34,211,238,0.25)]",
  },
] as const;

const impactStats = [
  {
    icon: Zap,
    value: "10×",
    label: "Higher engagement than Facebook Ads",
    detail: "Creator posts earn attention ads can’t buy.",
  },
  {
    icon: Music2,
    value: "+300%",
    label: "Increase in Spotify / Apple Music streams",
    detail: "Discovery on social converts to listens.",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Real organic views — zero bots guaranteed",
    detail: "Verified views only. Spam is auto-filtered.",
  },
] as const;

const roiCards = [
  {
    icon: LayoutDashboard,
    title: "Live Campaign Analytics",
    description:
      "Track every submitted video link and view count in real time from your Artist Studio.",
  },
  {
    icon: Sparkles,
    title: "Audio Brand Ownership",
    description:
      "Your song name stays attached to hundreds of viral videos — forever building recognition.",
  },
  {
    icon: Activity,
    title: "Cross-Platform Exposure",
    description:
      "Simultaneous push on TikTok, Instagram Reels, and Facebook Reels from one campaign.",
  },
  {
    icon: Wallet,
    title: "Budget Control",
    description:
      "Pay strictly per verified view. Unspent budget stays in your wallet — no wasted spend.",
  },
] as const;

function GrowthChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const reduce = useReducedMotion();

  // Chart space: width 560, height 220, padding left 8 right 8 bottom 8 top 16
  const adsPath = "M 24 180 C 120 178, 220 176, 320 174 C 400 172, 480 171, 536 170";
  const wePath =
    "M 24 182 C 100 180, 160 168, 210 140 C 270 95, 330 70, 390 42 C 450 18, 500 12, 536 10";

  return (
    <div
      ref={ref}
      className="overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-[#0b0f19]/90 p-6 shadow-[0_0_80px_rgba(99,102,241,0.08)] backdrop-blur-xl sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
            Simulated growth
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Traditional Ads vs WE REELS
          </h3>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            Flat paid reach vs an exponential creator explosion toward 500K+
            organic views.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-slate-400">
            <span className="size-2 rounded-full bg-slate-500" />
            Traditional Ads
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
            <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            WE REELS Explosion
          </span>
        </div>
      </div>

      <div className="relative mt-8 h-52 w-full sm:h-64">
        <svg
          viewBox="0 0 560 220"
          className="h-full w-full"
          role="img"
          aria-label="Growth chart comparing traditional ads to WE REELS creator campaigns"
        >
          <defs>
            <linearGradient id="weFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="weStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>

          {[40, 80, 120, 160].map((y) => (
            <line
              key={y}
              x1="24"
              x2="536"
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}

          <text x="24" y="214" fill="#64748b" fontSize="11">
            Day 1
          </text>
          <text x="250" y="214" fill="#64748b" fontSize="11">
            Week 1
          </text>
          <text x="490" y="214" fill="#64748b" fontSize="11">
            Week 3
          </text>

          <motion.path
            d={`${wePath} L 536 200 L 24 200 Z`}
            fill="url(#weFill)"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
          />

          <motion.path
            d={adsPath}
            fill="none"
            stroke="#64748b"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
            initial={{ pathLength: reduce ? 1 : 0, opacity: 0.4 }}
            animate={
              inView
                ? { pathLength: 1, opacity: 0.85 }
                : { pathLength: reduce ? 1 : 0, opacity: 0.4 }
            }
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.path
            d={wePath}
            fill="none"
            stroke="url(#weStroke)"
            strokeWidth="3.25"
            strokeLinecap="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={inView ? { pathLength: 1 } : { pathLength: reduce ? 1 : 0 }}
            transition={{ duration: 1.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.circle
            cx="536"
            cy="10"
            r="5"
            fill="#34d399"
            initial={{ opacity: 0, scale: 0 }}
            animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
            transition={{ delay: 1.4, type: "spring", stiffness: 260, damping: 16 }}
            style={{ filter: "drop-shadow(0 0 8px #34d399)" }}
          />
        </svg>

        <motion.div
          className="absolute top-2 right-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-200 backdrop-blur-md sm:top-4 sm:right-4"
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ delay: 1.5 }}
        >
          500K+ views
        </motion.div>
      </div>
    </div>
  );
}

function GlowCta({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <Link
      href={href}
      className="group relative inline-flex items-center justify-center overflow-hidden rounded-full px-8 py-3.5 text-sm font-semibold text-white"
    >
      <span
        className="absolute inset-0 rounded-full bg-[#6366F1] shadow-[0_0_42px_rgba(99,102,241,0.55)] transition group-hover:shadow-[0_0_64px_rgba(99,102,241,0.75)]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition duration-700 group-hover:translate-x-full"
        aria-hidden="true"
      />
      <span className="relative">{children}</span>
    </Link>
  );
}

export function ForArtistsView() {
  return (
    <ExplainerShell className="bg-[#0b0f19]">
      <Navbar />
      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 45% at 50% -5%, rgba(99,102,241,0.28), transparent), radial-gradient(ellipse 40% 30% at 15% 35%, rgba(16,185,129,0.1), transparent), radial-gradient(ellipse 35% 25% at 90% 20%, rgba(56,189,248,0.12), transparent)",
          }}
        />

        {/* Hero */}
        <section className="relative mx-auto max-w-5xl px-6 pb-20 pt-32 text-center sm:px-8 sm:pt-40 sm:pb-28">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.p
              variants={fadeUp}
              className="text-[11px] font-medium tracking-[0.22em] text-slate-500 uppercase"
            >
              Artist campaign studio
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-6 text-balance text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
            >
              Stop Wasting Money on Dead Ads. Turn Your Song into the Next Viral
              Trend.
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-slate-400 sm:text-lg"
            >
              Watch how 100+ creators take your audio clip and broadcast it
              across every major social platform simultaneously.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-10">
              <GlowCta href="/signup?role=artist">Launch Your Campaign</GlowCta>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4"
            >
              <p className="text-[11px] font-medium tracking-[0.18em] text-slate-500 uppercase">
                Multi-Platform Coverage
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {platforms.map((platform, index) => {
                  const Icon = platform.Icon;
                  return (
                    <motion.span
                      key={platform.label}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-md"
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 3.2,
                        repeat: Infinity,
                        delay: index * 0.35,
                        ease: "easeInOut",
                      }}
                    >
                      <Icon className="size-3.5 text-[#A5B4FC]" />
                      {platform.label}
                    </motion.span>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Ripple Effect Timeline */}
        <section className="relative mx-auto max-w-4xl px-6 pb-24 sm:px-8">
          <Reveal className="mb-12 text-center sm:mb-16">
            <p className="text-[11px] font-medium tracking-[0.22em] text-slate-500 uppercase">
              The ripple effect
            </p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Exactly what happens to your song
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              From one upload to a national trend — no digital marketing degree
              required.
            </p>
          </Reveal>

          <div className="relative">
            <div
              className="absolute top-8 bottom-8 left-7 w-px bg-gradient-to-b from-sky-400/40 via-indigo-400/30 to-emerald-400/40 sm:left-8"
              aria-hidden="true"
            />

            <ol className="space-y-5 sm:space-y-6">
              {rippleSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 0.05}>
                    <li className="relative grid grid-cols-[auto_1fr] gap-4 sm:gap-6">
                      <div
                        className={[
                          "relative z-10 flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-[#0b0f19]",
                          step.glow,
                          step.accent,
                        ].join(" ")}
                      >
                        <Icon className="size-5" strokeWidth={1.6} />
                      </div>
                      <article className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl transition hover:border-white/12 hover:bg-white/[0.04] sm:p-7">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-[11px] font-medium tracking-[0.18em] text-slate-500 uppercase">
                            Step {step.number}
                          </span>
                          <span className="hidden h-px flex-1 bg-white/5 sm:block" />
                        </div>
                        <h3 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                          {step.title}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-[15px]">
                          {step.description}
                        </p>
                      </article>
                    </li>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Chart + Impact Stats */}
        <section className="relative mx-auto max-w-6xl px-6 pb-24 sm:px-8">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] text-slate-500 uppercase">
              Why it works
            </p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Ads plateau. Creators explode.
            </h2>
          </Reveal>

          <Reveal>
            <GrowthChart />
          </Reveal>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {impactStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Reveal key={stat.label} delay={index * 0.06}>
                  <article className="h-full rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 backdrop-blur-xl">
                    <div className="flex size-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-300">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </div>
                    <p className="mt-5 text-3xl font-semibold tracking-tight text-white">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-200">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {stat.detail}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ROI Bento */}
        <section className="relative mx-auto max-w-6xl px-6 pb-24 sm:px-8">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] text-slate-500 uppercase">
              What you actually get
            </p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Your ROI, broken down
            </h2>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {roiCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.title} delay={index * 0.05}>
                  <article className="group h-full rounded-[1.75rem] border border-white/[0.07] bg-gradient-to-br from-white/[0.04] to-transparent p-7 transition hover:border-[#6366F1]/30 hover:from-[#6366F1]/[0.08] sm:p-8">
                    <div className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-black/30 text-[#A5B4FC] transition group-hover:border-[#6366F1]/35 group-hover:text-white">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {card.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative mx-auto max-w-4xl px-6 pb-28 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-[#6366F1]/30 bg-[#6366F1]/[0.1] px-8 py-14 text-center shadow-[0_0_80px_rgba(99,102,241,0.2)] sm:px-12 sm:py-16">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,0.15),_transparent_60%)]"
                aria-hidden="true"
              />
              <BarChart3
                className="relative mx-auto size-8 text-[#A5B4FC]"
                strokeWidth={1.5}
              />
              <h2 className="relative mt-6 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Ready to make your song the next big sound in Sri Lanka?
              </h2>
              <p className="relative mx-auto mt-4 max-w-md text-sm leading-6 text-slate-300">
                Launch your Artist Studio, set a budget, and let verified
                creators turn your audio into a nationwide trend.
              </p>
              <div className="relative mt-9">
                <GlowCta href="/signup?role=artist">
                  Get Started as an Artist
                </GlowCta>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </ExplainerShell>
  );
}
