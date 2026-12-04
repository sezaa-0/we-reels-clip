"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  ExplainerShell,
  Reveal,
  fadeUp,
  stagger,
} from "@/components/pages/explainer-shared";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Clock3,
  Landmark,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type CalculatorPlatform = "tiktok" | "instagram" | "facebook";

const PLATFORMS: readonly {
  id: CalculatorPlatform;
  label: string;
  multiplier: number;
}[] = [
  { id: "tiktok", label: "TikTok", multiplier: 1 },
  { id: "instagram", label: "Instagram", multiplier: 0.95 },
  { id: "facebook", label: "Facebook", multiplier: 0.9 },
];

/** Illustrative base rate (LKR per 1,000 verified views). */
const BASE_RPM_LKR = 200;

const tiers = [
  {
    id: "starter",
    name: "Starter Creator",
    range: "1,000 – 10,000 views",
    badge: "Base RPM",
    description:
      "Perfect for accounts just starting out. Earn the campaign’s base rate per 1,000 verified views — no follower minimum required.",
    perk: "Base rate per 1K views (RPM)",
    icon: Zap,
    featured: false,
  },
  {
    id: "viral",
    name: "Viral Trendsetter",
    range: "10,000 – 50,000 views",
    badge: "+5% Viral Bonus",
    description:
      "Includes a +5% Viral Bonus on top of the base view rate as your organic reach compounds.",
    perk: "Base RPM + 5% viral bonus",
    icon: TrendingUp,
    featured: true,
  },
  {
    id: "elite",
    name: "Elite Reeler",
    range: "50,000+ views",
    badge: "+10% Bonus",
    description:
      "Maximum RPM payout plus a +10% High-Performance Bonus. Priority fast-track withdrawal processing.",
    perk: "Max RPM + 10% + priority payout",
    icon: Star,
    featured: false,
  },
] as const;

const factors = [
  {
    icon: ShieldCheck,
    title: "Organic Reach Verification",
    description:
      "Our automated system filters out bots, spam, and loop-views to count 100% genuine user impressions.",
  },
  {
    icon: BarChart3,
    title: "Campaign Budget Rate",
    description:
      "Artists set custom bonus rates, paying higher RPMs during promotional weeks.",
  },
  {
    icon: Clock3,
    title: "Video Retention",
    description:
      "Videos with full watch time and high share counts qualify for additional engagement rewards.",
  },
] as const;

const trustRules = [
  {
    icon: Landmark,
    title: "Minimum Payout",
    description:
      "Direct bank transfer once your wallet hits Rs. 1,000.",
  },
  {
    icon: Zap,
    title: "Processing Time",
    description:
      "Funds arrive in your local bank account within 1 to 3 business days.",
  },
  {
    icon: Shield,
    title: "Fraud Protection",
    description:
      "Fair-play policy ensuring real creators get paid strictly for authentic views.",
  },
] as const;

function formatViews(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(value % 1000 === 0 ? 0 : 1)}K`;
  }
  return String(value);
}

function formatLkr(amount: number) {
  return `Rs. ${Math.round(amount).toLocaleString("en-LK")}`;
}

function tierBonusForViews(views: number) {
  if (views >= 50_000) return 0.1;
  if (views >= 10_000) return 0.05;
  return 0;
}

function estimateEarnings(
  views: number,
  platform: CalculatorPlatform,
): { earnings: number; rpm: number; bonusPercent: number } {
  const platformMeta = PLATFORMS.find((item) => item.id === platform);
  const multiplier = platformMeta?.multiplier ?? 1;
  const bonusPercent = tierBonusForViews(views);
  const rpm = BASE_RPM_LKR * multiplier * (1 + bonusPercent);
  const earnings = (views / 1000) * rpm;
  return { earnings, rpm, bonusPercent };
}

function EarningsCalculator() {
  const [platform, setPlatform] = useState<CalculatorPlatform>("tiktok");
  const [views, setViews] = useState(25_000);

  const estimate = useMemo(
    () => estimateEarnings(views, platform),
    [views, platform],
  );

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-white/[0.03] shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      <div className="border-b border-white/[0.06] px-6 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
            <BarChart3 className="size-5" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-white">
              Estimated Earnings Calculator
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              Choose a platform, set your views, see your projection
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-7">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.14em] text-slate-500 uppercase">
              Platform
            </p>
            <div
              className="grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Platform"
            >
              {PLATFORMS.map((item) => {
                const selected = platform === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPlatform(item.id)}
                    className={[
                      "rounded-2xl border px-3 py-3 text-sm font-medium transition",
                      selected
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.15)]"
                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white",
                    ].join(" ")}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-end justify-between gap-3">
              <p className="text-xs font-medium tracking-[0.14em] text-slate-500 uppercase">
                Estimated views
              </p>
              <p className="text-sm font-semibold text-white">
                {formatViews(views)} views
              </p>
            </div>
            <input
              type="range"
              min={1000}
              max={500000}
              step={1000}
              value={views}
              onChange={(e) => setViews(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-emerald-400 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-400 [&::-webkit-slider-thumb]:shadow-[0_0_14px_rgba(52,211,153,0.55)]"
              aria-label="Estimated views"
            />
            <div className="mt-2 flex justify-between text-[11px] text-slate-500">
              <span>1K</span>
              <span>250K</span>
              <span>500K</span>
            </div>
          </div>
        </div>

        <motion.div
          key={`${platform}-${views}`}
          initial={{ opacity: 0.65, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col justify-center rounded-3xl border border-emerald-400/25 bg-emerald-500/[0.12] p-6 shadow-[0_0_40px_rgba(16,185,129,0.12)]"
        >
          <p className="text-[11px] font-medium tracking-[0.16em] text-emerald-300/80 uppercase">
            Estimated earnings
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {formatLkr(estimate.earnings)}
          </p>
          <p className="mt-3 text-sm text-slate-300">
            Effective ~{formatLkr(estimate.rpm)} / 1K views
            {estimate.bonusPercent > 0
              ? ` · includes +${Math.round(estimate.bonusPercent * 100)}% tier bonus`
              : ""}
          </p>
          <p className="mt-5 text-xs leading-relaxed text-slate-400">
            Based on base rates + engagement bonuses. Actual payouts depend on
            campaign CPM and verified organic views.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export function PayoutRatesView() {
  return (
    <ExplainerShell className="bg-[#0B0D12] text-white">
      <Navbar />
      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 40% at 50% -5%, rgba(16,185,129,0.12), transparent), radial-gradient(ellipse 40% 30% at 90% 20%, rgba(99,102,241,0.1), transparent)",
          }}
        />

        {/* Hero */}
        <section className="relative mx-auto max-w-4xl px-6 pb-14 pt-32 text-center sm:px-8 sm:pb-16 sm:pt-40">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium tracking-[0.18em] text-slate-400 uppercase"
            >
              <Sparkles className="size-3.5 text-emerald-300" strokeWidth={1.75} />
              Creator payouts
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-7 text-balance text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl"
            >
              Transparent Rates. Zero Hidden Fine Print.
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg"
            >
              Know exactly what your creativity is worth. Real-time view tracking
              with direct payouts to your Sri Lankan bank account.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10">
              <Link
                href="/signup?role=creator"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-slate-200"
              >
                Start Earning Now
                <ArrowRight className="size-4" strokeWidth={1.75} />
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Calculator */}
        <section className="relative mx-auto max-w-5xl px-6 pb-20 sm:px-8 sm:pb-24">
          <Reveal>
            <EarningsCalculator />
          </Reveal>
        </section>

        {/* Tiers */}
        <section className="relative mx-auto max-w-6xl px-6 pb-20 sm:px-8 sm:pb-24">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              Tiered rate system
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              The more you grow, the more you earn
            </h2>
          </Reveal>

          <div className="grid gap-4 lg:grid-cols-3">
            {tiers.map((tier, index) => {
              const Icon = tier.icon;
              return (
                <Reveal key={tier.id} delay={index * 0.06}>
                  <article
                    className={[
                      "flex h-full flex-col rounded-[1.75rem] border p-7 backdrop-blur-xl sm:p-8",
                      tier.featured
                        ? "border-emerald-400/25 bg-emerald-500/[0.08] shadow-[0_0_50px_rgba(16,185,129,0.08)]"
                        : "border-white/[0.08] bg-white/[0.03]",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={[
                          "inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase",
                          tier.featured
                            ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                            : "border-white/10 bg-white/[0.03] text-slate-400",
                        ].join(" ")}
                      >
                        {tier.badge}
                      </span>
                      <span
                        className={[
                          "flex size-10 items-center justify-center rounded-xl border",
                          tier.featured
                            ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                            : "border-white/10 bg-white/[0.03] text-slate-400",
                        ].join(" ")}
                      >
                        <Icon className="size-4" strokeWidth={1.6} />
                      </span>
                    </div>
                    <h3 className="mt-7 text-2xl font-semibold tracking-tight text-white">
                      {tier.name}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-slate-300">
                      {tier.range}
                    </p>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-400">
                      {tier.description}
                    </p>
                    <div className="mt-7 border-t border-white/[0.06] pt-5">
                      <p className="text-[11px] tracking-[0.14em] text-slate-500 uppercase">
                        You earn
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {tier.perk}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* How calculated */}
        <section className="relative mx-auto max-w-5xl px-6 pb-20 sm:px-8 sm:pb-24">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              Transparency
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              How your money is calculated
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
              Three factors shape your final payout — every one designed to
              reward real creators.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-3">
            {factors.map((factor, index) => {
              const Icon = factor.icon;
              return (
                <Reveal key={factor.title} delay={index * 0.06}>
                  <article className="h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl">
                    <span className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#A5B4FC]">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </span>
                    <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                      Factor {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-white">
                      {factor.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {factor.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Withdrawal & trust */}
        <section className="relative mx-auto max-w-5xl px-6 pb-20 sm:px-8 sm:pb-24">
          <Reveal className="mb-10 text-center">
            <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              Withdrawal and trust
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Clear rules. No surprises.
            </h2>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-3">
            {trustRules.map((rule, index) => {
              const Icon = rule.icon;
              return (
                <Reveal key={rule.title} delay={index * 0.05}>
                  <article className="flex h-full gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl sm:p-6">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-emerald-300">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {rule.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {rule.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative mx-auto max-w-3xl px-6 pb-28 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.03] px-8 py-14 text-center backdrop-blur-xl sm:px-12 sm:py-16">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14),_transparent_55%)]"
                aria-hidden="true"
              />
              <h2 className="relative text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Turn your views into your next paycheck.
              </h2>
              <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                Join free, pick a campaign, and start earning from verified
                organic views — paid straight to your bank.
              </p>
              <div className="relative mt-8">
                <Link
                  href="/signup?role=creator"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-black shadow-[0_0_40px_rgba(16,185,129,0.3)] transition hover:bg-emerald-400"
                >
                  Join WE REELS Today
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </ExplainerShell>
  );
}
