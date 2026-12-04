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
  CheckCircle2,
  Headphones,
  Landmark,
  Link2,
  Music2,
  Play,
  Repeat2,
  Smartphone,
  Wallet,
} from "lucide-react";
import Link from "next/link";

const ecosystem = [
  {
    icon: Music2,
    title: "The Artist",
    description:
      "Artists want their new tracks to go viral. They fund campaigns on our platform to reach a wider audience — paying for real organic exposure instead of guessing with ads.",
  },
  {
    icon: Repeat2,
    title: "The Platform",
    description:
      "WE REELS securely holds the campaign budget and connects the track to verified creators. We verify submissions, track views, and keep payouts transparent for both sides.",
  },
  {
    icon: Wallet,
    title: "The Creator",
    description:
      "You create a video using their track, generate organic views, and earn a direct share of the artist’s budget — deposited into your wallet as verified views grow.",
  },
] as const;

const steps = [
  {
    number: "01",
    title: "Discover & Select",
    icon: Headphones,
    explanation:
      "Log into your personalized Creator Dashboard. Browse through a curated library of trending tracks and active campaigns. Every track clearly displays its exact payout rate per view. Take your time to pick a song that perfectly matches your unique style and your audience’s vibe.",
    why: "Why it matters: Choosing the right track means higher engagement — and higher earnings — because the audio already fits what your followers want to watch.",
  },
  {
    number: "02",
    title: "Create with Freedom",
    icon: Smartphone,
    explanation:
      "We believe in absolute creative freedom. Open your preferred social app—TikTok, Instagram, or Facebook. Record a dance, a vlog, a comedy skit, or a cinematic edit. The only requirement is that you use the specific audio snippet provided in the campaign. Make it authentic.",
    why: "Why it matters: Algorithms reward originality. When your video feels natural, it travels further — and every organic view is money in your wallet.",
  },
  {
    number: "03",
    title: "Submit Your Proof",
    icon: Link2,
    explanation:
      "Once your masterpiece is published on your social media, copy the post’s URL. Come back to your WE REELS dashboard and paste the link into the submission field. Our automated engine will instantly verify the link, check the audio match, and activate your earning tracker.",
    why: "Why it matters: Verification protects everyone. Artists only pay for real uses of their song — and you only get credited for views that genuinely count.",
  },
  {
    number: "04",
    title: "Earn & Withdraw",
    icon: Landmark,
    explanation:
      "As your video accumulates real, organic views, your WE REELS wallet balance updates automatically. We filter out bots to ensure fair play. Once you reach the minimum threshold, click withdraw, and the funds will be transferred directly to your local bank account.",
    why: "Why it matters: Clear tracking and local bank payouts mean you always know what you’ve earned — and when you’ll get paid.",
  },
] as const;

export function HowItWorksView() {
  return (
    <ExplainerShell className="bg-[#0B0D12] text-white">
      <Navbar />
      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 45% at 50% -8%, rgba(99,102,241,0.22), transparent), radial-gradient(ellipse 40% 30% at 85% 25%, rgba(16,185,129,0.08), transparent)",
          }}
        />

        {/* Hero */}
        <section className="relative mx-auto max-w-4xl px-6 pb-16 pt-32 text-center sm:px-8 sm:pb-24 sm:pt-40">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium tracking-[0.18em] text-slate-400 uppercase"
            >
              <Play className="size-3 text-[#A5B4FC]" strokeWidth={1.75} />
              Creator journey
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-7 text-balance text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl"
            >
              Turn Your Views into Real Income.
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg"
            >
              Understand exactly how WE REELS connects your creativity with top
              artists, allowing you to monetize your organic reach transparently.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10">
              <Link
                href="/signup?role=creator"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-slate-200"
              >
                Start Reeling
                <ArrowRight className="size-4" strokeWidth={1.75} />
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Ecosystem */}
        <section className="relative mx-auto max-w-6xl px-6 pb-20 sm:px-8 sm:pb-28">
          <Reveal className="mb-10 text-center sm:mb-14">
            <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              The ecosystem
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Where does the money come from?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Artists fund campaigns. WE REELS connects tracks to creators. You
              get paid for the organic views you already know how to earn.
            </p>
          </Reveal>

          <div className="relative grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
            {ecosystem.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="contents">
                  <Reveal delay={index * 0.08} className="h-full">
                    <article className="flex h-full flex-col rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl sm:p-7">
                      <span className="flex size-12 items-center justify-center rounded-2xl border border-[#6366F1]/30 bg-[#6366F1]/10 text-[#A5B4FC] shadow-[0_0_28px_rgba(99,102,241,0.2)]">
                        <Icon className="size-5" strokeWidth={1.6} />
                      </span>
                      <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </article>
                  </Reveal>

                  {index < ecosystem.length - 1 ? (
                    <div
                      className="hidden items-center justify-center lg:flex"
                      aria-hidden="true"
                    >
                      <svg
                        width="48"
                        height="16"
                        viewBox="0 0 48 16"
                        fill="none"
                        className="text-slate-600"
                      >
                        <path
                          d="M2 8h40"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M38 3l7 5-7 5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </svg>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-center text-xs tracking-wide text-slate-500 lg:hidden">
            Artist → Platform → Creator
          </p>
        </section>

        {/* Deep-dive timeline */}
        <section className="relative mx-auto max-w-3xl px-6 pb-24 sm:px-8 sm:pb-32">
          <Reveal className="mb-10 text-center sm:mb-14">
            <p className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase">
              Step-by-step
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              How you go from video to paycheck
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Four clear stages — each designed so you always know what to do
              next, and why it earns you money.
            </p>
          </Reveal>

          <div className="relative">
            <div
              className="absolute top-4 bottom-4 left-[1.65rem] w-px bg-gradient-to-b from-[#6366F1]/50 via-emerald-400/30 to-white/10 sm:left-8"
              aria-hidden="true"
            />

            <ol className="space-y-6 sm:space-y-8">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 0.05}>
                    <li className="relative grid grid-cols-[auto_1fr] gap-4 sm:gap-6">
                      <div className="relative z-10 flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-[#0B0D12] text-[#A5B4FC] shadow-[0_0_32px_rgba(99,102,241,0.22)] sm:size-16">
                        <Icon className="size-5 sm:size-6" strokeWidth={1.6} />
                      </div>
                      <article className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl sm:p-7">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A5B4FC] uppercase">
                            Step {step.number}
                          </p>
                          {index === steps.length - 1 ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium tracking-wide text-emerald-300 uppercase">
                              <CheckCircle2 className="size-3" strokeWidth={1.75} />
                              Payout
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                          {step.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                          {step.explanation}
                        </p>
                        <p className="mt-4 rounded-2xl border border-white/[0.06] bg-black/20 px-4 py-3 text-sm leading-relaxed text-slate-400">
                          {step.why}
                        </p>
                      </article>
                    </li>
                  </Reveal>
                );
              })}
            </ol>
          </div>

          <Reveal className="mt-16 text-center">
            <Link
              href="/signup?role=creator"
              className="inline-flex items-center gap-2 rounded-full bg-[#6366F1] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_40px_rgba(99,102,241,0.35)] transition hover:bg-[#7375F5]"
            >
              Start Reeling
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </Link>
            <p className="mt-4 text-xs text-slate-500">
              Free to join · Verified organic views only · Local bank payouts
            </p>
          </Reveal>
        </section>
      </main>
      <Footer />
    </ExplainerShell>
  );
}
