"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Reveal, fadeUp, stagger } from "@/components/pages/explainer-shared";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

export function DocShell({
  children,
  className = "bg-[#0B0D12]",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-h-screen text-white ${className}`}>
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}

export function DocHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <motion.header
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="mx-auto max-w-4xl px-6 pt-32 pb-10 text-center sm:px-8 sm:pt-36 sm:pb-12"
    >
      <motion.p
        variants={fadeUp}
        className="text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase"
      >
        {eyebrow}
      </motion.p>
      <motion.h1
        variants={fadeUp}
        className="mt-4 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
      >
        {title}
      </motion.h1>
      <motion.p
        variants={fadeUp}
        className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg"
      >
        {description}
      </motion.p>
    </motion.header>
  );
}

export function SimpleSummary({ children }: { children: ReactNode }) {
  return (
    <div className="mb-8 flex gap-3 rounded-2xl bg-white/[0.04] px-5 py-5 backdrop-blur-md sm:gap-4">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#6366F1]/15 text-[#A5B4FC]">
        <Info className="size-4" strokeWidth={1.75} />
      </span>
      <div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A5B4FC] uppercase">
          Simple summary
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{children}</p>
      </div>
    </div>
  );
}

export function GuideSection({
  id,
  icon: Icon,
  title,
  children,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <section id={id} className="scroll-mt-32">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-[#A5B4FC]">
            <Icon className="size-5" strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              {title}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {children}
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export type TocItem = { id: string; label: string };

export function LegalDocShell({
  title,
  description,
  updatedAt,
  toc,
  children,
}: {
  title: string;
  description: string;
  updatedAt: string;
  toc: readonly TocItem[];
  children: ReactNode;
}) {
  const [activeSection, setActiveSection] = useState(toc[0]?.id ?? "");

  useEffect(() => {
    const elements = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveSection(id);
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <Navbar />

      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.12),_transparent_60%)]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-7xl items-start gap-16 px-6 py-24">
          {/* Floating TOC — no borders, no boxes */}
          <aside className="sticky top-32 hidden w-64 shrink-0 lg:block">
            <nav aria-label="Table of contents">
              <p className="mb-4 text-[11px] font-medium tracking-[0.2em] text-gray-500 uppercase">
                On this page
              </p>
              <ul>
                {toc.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          scrollToSection(item.id);
                        }}
                        className={
                          isActive
                            ? "block border-l-2 border-emerald-500 py-2 pl-4 text-sm font-medium text-white transition-all"
                            : "block border-l-2 border-transparent py-2 pl-4 text-sm text-gray-500 transition-colors hover:text-gray-300"
                        }
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          <main className="max-w-3xl flex-1">
            <motion.header
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="mb-16"
            >
              <motion.p
                variants={fadeUp}
                className="text-[11px] font-medium tracking-[0.22em] text-slate-500 uppercase"
              >
                Legal
              </motion.p>
              <motion.h1
                variants={fadeUp}
                className="mt-5 text-balance text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl"
              >
                {title}
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-5 text-pretty text-base leading-relaxed text-slate-400 sm:text-lg sm:leading-relaxed"
              >
                {description}
              </motion.p>
              <motion.p
                variants={fadeUp}
                className="mt-6 text-xs text-slate-500"
              >
                Last updated: {updatedAt}
              </motion.p>
            </motion.header>

            <div className="space-y-24">{children}</div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

/** @deprecated Prefer LegalDocShell for legal pages */
export function LegalLayout({
  toc,
  children,
  updatedAt,
}: {
  toc: readonly TocItem[];
  children: ReactNode;
  updatedAt: string;
}) {
  return (
    <LegalDocShell
      title="Legal"
      description=""
      updatedAt={updatedAt}
      toc={toc}
    >
      {children}
    </LegalDocShell>
  );
}

export function LegalSection({
  id,
  title,
  summary,
  children,
}: {
  id: string;
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32">
      <Reveal>
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <div className="mt-6">
          <SimpleSummary>{summary}</SimpleSummary>
        </div>
        <div className="space-y-5 text-[15px] leading-relaxed text-slate-400 sm:text-base sm:leading-loose">
          {children}
        </div>
      </Reveal>
    </section>
  );
}
