"use client";

import { useState } from "react";
import { ChevronDown, Mail, MessageCircle } from "lucide-react";

const faqs = [
  {
    q: "When do I get paid?",
    a: "Once your verified earnings clear LKR 2,500, you can request an instant transfer to Sampath, BOC, or Commercial Bank. Settlements typically post within minutes during banking hours.",
  },
  {
    q: "Why weren’t my views counted?",
    a: "Views only count when ACRCloud matches your clip’s audio to the campaign fingerprint. Heavy distortion, wrong sounds, or private posts will not verify.",
  },
  {
    q: "Can I run multiple campaigns at once?",
    a: "Yes. Creators can claim multiple live campaigns. Artists can run parallel campaigns with separate budgets and fingerprints.",
  },
  {
    q: "How do I reconnect TikTok or Instagram?",
    a: "Open your dashboard → Connected Accounts → Reconnect. Expired tokens pause verification until you re-authorize.",
  },
  {
    q: "What counts as fraud?",
    a: "Bot traffic, purchased views, audio spoofing, and fake engagement rings are blocked. Confirmed manipulation can void earnings and suspend accounts.",
  },
] as const;

export function SupportHub() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-3xl border border-white/10 bg-[#0D1017]/80 px-6 py-4 backdrop-blur-xl sm:px-8">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
            System status
          </p>
          <p className="mt-1 text-sm font-medium text-white">
            All systems operational
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1 text-xs font-medium text-[#10B981]">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-[#10B981]" />
          </span>
          Live
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <a
          href="https://wa.me/94770000000"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-3xl border border-white/10 bg-[#0D1017]/80 p-8 backdrop-blur-xl transition-colors hover:border-white/20"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#10B981]">
            <MessageCircle className="size-4" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-white">WhatsApp</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Chat with support for campaign, payout, or account issues.
          </p>
          <p className="mt-4 text-sm font-medium text-slate-200">
            Message us →
          </p>
        </a>

        <a
          href="mailto:support@wereels.lk"
          className="rounded-3xl border border-white/10 bg-[#0D1017]/80 p-8 backdrop-blur-xl transition-colors hover:border-white/20"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#6366F1]">
            <Mail className="size-4" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-white">Email</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Prefer async? Email us and we&apos;ll reply within one business day.
          </p>
          <p className="mt-4 text-sm font-medium text-slate-200">
            support@wereels.lk
          </p>
        </a>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#0D1017]/80 p-2 backdrop-blur-xl sm:p-3">
        <p className="px-4 pt-4 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase sm:px-5">
          FAQ
        </p>
        <div className="mt-2 divide-y divide-white/5">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.q} className="px-2 sm:px-3">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-3 py-4 text-left sm:px-4"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-medium text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <p className="px-3 pb-4 text-sm leading-relaxed text-slate-400 sm:px-4">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
