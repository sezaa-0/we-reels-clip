import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

type FeaturePageShellProps = {
  badge: string;
  title: string;
  description: string;
  children: ReactNode;
  /** Narrow reading width for guides & legal pages */
  narrow?: boolean;
};

export function FeaturePageShell({
  badge,
  title,
  description,
  children,
  narrow = false,
}: FeaturePageShellProps) {
  return (
    <div className="min-h-screen bg-[#0B0D12] text-white">
      <Navbar />
      <main className="relative overflow-hidden px-6 py-20 pt-28 sm:pt-32">
        <div
          className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#6366F1]/20 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 top-40 h-80 w-80 rounded-full bg-[#10B981]/12 blur-[130px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 left-1/3 h-64 w-64 rounded-full bg-[#38BDF8]/10 blur-[110px]"
          aria-hidden="true"
        />

        <div
          className={`relative mx-auto ${narrow ? "max-w-5xl" : "max-w-7xl"}`}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>

          <div className="mt-10 max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
              {badge}
            </span>
            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-slate-400 sm:text-lg">
              {description}
            </p>
          </div>

          <div className="mt-14">{children}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
