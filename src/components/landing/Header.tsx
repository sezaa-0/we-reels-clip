"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const navigation = [
  { label: "Campaigns", href: "#campaigns" },
  { label: "Creators", href: "#creators" },
  { label: "Artists", href: "#artists" },
  { label: "Payouts", href: "#payouts" },
] as const;

export function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed left-1/2 top-5 z-50 w-[92%] max-w-5xl -translate-x-1/2 rounded-2xl border border-[#1E293B] bg-[#111318]/70 px-6 py-3 shadow-2xl backdrop-blur-xl transition-all duration-300">
      <div className="flex h-9 items-center justify-between">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-[0.17em] text-white"
          aria-label="WE REELS home"
        >
          WE REELS
          <span
            className="size-1.5 animate-pulse rounded-full bg-[#6366F1] shadow-[0_0_12px_#6366F1]"
            aria-hidden="true"
          />
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm text-slate-400 transition-all duration-200 hover:text-white hover:drop-shadow-[0_0_8px_rgba(129,140,248,0.7)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/signup?role=artist"
            className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:bg-white/10 hover:text-white"
          >
            Launch Campaign
          </Link>
          <Link
            href="/signup?role=reeler"
            className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-all hover:bg-slate-200"
          >
            Start Reeling
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/5 hover:text-white md:hidden"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
        >
          {isOpen ? (
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Menu className="size-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.nav
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="mt-3 space-y-1 border-t border-[#1E293B] pt-3">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <div className="grid grid-cols-1 gap-2 pt-3">
                <Link
                  href="/signup?role=artist"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:bg-white/10 hover:text-white"
                >
                  Launch Campaign
                </Link>
                <Link
                  href="/signup?role=reeler"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition-all hover:bg-slate-200"
                >
                  Start Reeling
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
