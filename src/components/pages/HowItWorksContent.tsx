"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

type Mode = "reelers" | "artists";

const workflows: Record<
  Mode,
  {
    label: string;
    cta: string;
    href: string;
    steps: readonly {
      title: string;
      detail: string;
      points: readonly string[];
    }[];
  }
> = {
  reelers: {
    label: "Content Creators",
    cta: "Start Reeling",
    href: "/signup?role=reeler",
    steps: [
      {
        title: "Connect & pick a campaign",
        detail:
          "Link TikTok or Instagram Reels, then choose a live track with a locked LKR rate.",
        points: [
          "No follower minimum",
          "Clear audio rights included",
          "Live budget visibility",
        ],
      },
      {
        title: "Post & get verified",
        detail:
          "Publish your clip. ACRCloud fingerprints the audio and credits verified views only.",
        points: [
          "Real-time view matching",
          "Anti-fraud audio checks",
          "Platform-native tracking",
        ],
      },
      {
        title: "Cash out in LKR",
        detail:
          "Hit the threshold and settle instantly to Sampath, BOC, or Commercial Bank.",
        points: [
          "Transparent CPM rates",
          "Instant bank transfers",
          "Campaign history in dashboard",
        ],
      },
    ],
  },
  artists: {
    label: "Song Owners",
    cta: "Launch Campaign",
    href: "/signup?role=artist",
    steps: [
      {
        title: "Upload & configure",
        detail:
          "Drop your master, set budget, platforms, and verified-view goals in minutes.",
        points: [
          "Release curation support",
          "Budget controls",
          "Target platform mix",
        ],
      },
      {
        title: "Fingerprint & distribute",
        detail:
          "We register your track with ACRCloud and match it to vetted Sri Lankan creators.",
        points: [
          "Audio integrity protection",
          "Creator matching",
          "Fraud-resistant delivery",
        ],
      },
      {
        title: "Track ROI live",
        detail:
          "Watch spend, verified reach, and creator performance update in real time.",
        points: [
          "Spend vs views analytics",
          "Creator-level breakdown",
          "Campaign pause controls",
        ],
      },
    ],
  },
};

export function HowItWorksContent() {
  const [mode, setMode] = useState<Mode>("reelers");
  const workflow = workflows[mode];

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["reelers", "For Reelers"],
            ["artists", "For Artists"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              mode === id
                ? "bg-white text-black"
                : "border border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-slate-400">
        Viewing workflow for{" "}
        <span className="text-white">{workflow.label}</span>
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {workflow.steps.map((step, index) => (
          <article
            key={step.title}
            className="rounded-3xl border border-white/10 bg-[#0D1017]/80 p-8 shadow-2xl backdrop-blur-xl"
          >
            <span
              className={`inline-flex size-9 items-center justify-center rounded-full border text-xs font-semibold ${
                mode === "reelers"
                  ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                  : "border-[#6366F1]/30 bg-[#6366F1]/10 text-[#A5B4FC]"
              }`}
            >
              0{index + 1}
            </span>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-white">
              {step.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {step.detail}
            </p>
            <ul className="mt-6 space-y-3">
              {step.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-slate-400"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href={workflow.href}
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-white hover:text-black"
        >
          {workflow.cta}
        </Link>
      </div>
    </>
  );
}
