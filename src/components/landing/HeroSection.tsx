"use client";

import { useAuthSession } from "@/hooks/useAuthSession";
import { dashboardPathForRole } from "@/lib/auth/redirect";
import { motion } from "framer-motion";
import { Music2 } from "lucide-react";
import Link from "next/link";

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export function HeroSection() {
  const { status, role } = useAuthSession();
  const isAuthed = status === "authed";
  const dashboardHref = dashboardPathForRole(role ?? "creator");

  return (
    <section
      id="artists"
      className="relative overflow-hidden bg-transparent px-5 pb-20 pt-24 sm:px-8 sm:pb-24 sm:pt-32"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(rgba(99,102,241,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.055) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "linear-gradient(to bottom, black, transparent 82%)",
        }}
      />
      <div
        className="pointer-events-none absolute top-8 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-[#6366F1]/14 blur-[130px]"
        aria-hidden="true"
      />

      <motion.div
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.1 }}
        className="relative mx-auto flex max-w-5xl flex-col items-center text-center"
      >
        <motion.div
          variants={reveal}
          transition={{ duration: 0.45 }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#111318]/80 px-3 py-1.5 text-xs font-medium text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          <Music2
            className="size-3.5 text-[#6366F1]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          Sri Lanka&apos;s #1 Music Promotion Network
        </motion.div>

        <motion.h1
          variants={reveal}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-4xl text-balance text-center text-5xl font-semibold leading-[0.98] tracking-[-0.055em] text-white sm:text-7xl lg:text-[5.7rem]"
        >
          Turn Your Views Into Cash.{" "}
          <span className="text-slate-400">Promote Music with Impact.</span>
        </motion.h1>

        <motion.p
          variants={reveal}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-7 max-w-2xl text-pretty text-center text-base leading-7 text-slate-400 sm:text-lg"
        >
          Connect your TikTok &amp; Instagram Reels pages, promote trending
          tracks, and get paid directly to your Sri Lankan bank account.
        </motion.p>

        <motion.div
          variants={reveal}
          transition={{ duration: 0.5 }}
          className="mt-10 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
        >
          {isAuthed ? (
            <motion.div
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto"
            >
              <Link
                href={dashboardHref}
                className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full p-[1.5px] sm:w-auto"
              >
                <span
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                  aria-hidden="true"
                >
                  <span className="cta-border-beam cta-border-beam--reeler" />
                </span>
                <span className="relative z-10 flex w-full items-center justify-center whitespace-nowrap rounded-full bg-[#0B0D12]/90 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/10 sm:w-auto">
                  Go to Dashboard
                </span>
              </Link>
            </motion.div>
          ) : (
            <>
              <motion.div
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href="/signup?role=creator"
                  className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full p-[1.5px] sm:w-auto"
                >
                  <span
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                    aria-hidden="true"
                  >
                    <span className="cta-border-beam cta-border-beam--reeler" />
                  </span>
                  <span className="relative z-10 flex w-full items-center justify-center whitespace-nowrap rounded-full bg-[#0B0D12]/90 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/10 sm:w-auto">
                    Start Reeling
                  </span>
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href="/signup?role=artist"
                  className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full p-[1.5px] sm:w-auto"
                >
                  <span
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                    aria-hidden="true"
                  >
                    <span className="cta-border-beam cta-border-beam--artist" />
                  </span>
                  <span className="relative z-10 flex w-full items-center justify-center whitespace-nowrap rounded-full bg-[#0B0D12]/90 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/10 sm:w-auto">
                    Launch Campaign
                  </span>
                </Link>
              </motion.div>
            </>
          )}
        </motion.div>

        <motion.div
          variants={reveal}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-9 flex items-center justify-center gap-5 text-xs text-slate-500"
        >
          <span>No joining fee</span>
          <span className="size-1 rounded-full bg-slate-700" />
          <span>Verified payouts</span>
          <span className="size-1 rounded-full bg-slate-700" />
          <span>Local support</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
