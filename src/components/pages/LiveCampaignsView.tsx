"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  ExplainerShell,
  fadeUp,
  stagger,
} from "@/components/pages/explainer-shared";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Filter,
  Music2,
  Radio,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type PlatformFilter = "all" | "tiktok" | "instagram" | "facebook";
type CampaignPlatform = "tiktok" | "instagram" | "facebook";
type CampaignBadge = "trending" | "high_payout" | "new";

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

type Campaign = {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  platforms: CampaignPlatform[];
  rpm: string;
  budget: string;
  badge: CampaignBadge;
};

const CAMPAIGNS: readonly Campaign[] = [
  {
    id: "mulawe",
    title: "Mulawe",
    artist: "Mihiran",
    coverUrl: "/campaigns/mulawe.jpg",
    platforms: ["tiktok", "instagram"],
    rpm: "LKR 250 / 1K",
    budget: "LKR 450K",
    badge: "trending",
  },
  {
    id: "le-nasiye-ma",
    title: "Le Nasiye Ma",
    artist: "Pamith Mandiv",
    coverUrl: "/campaigns/le-nasiye-ma.jpg",
    platforms: ["tiktok", "instagram"],
    rpm: "LKR 180 / 1K",
    budget: "LKR 320K",
    badge: "high_payout",
  },
  {
    id: "sanda-numba-awidin",
    title: "Sanda Numba Awidin",
    artist: "Uvindu Ayshcharya",
    coverUrl: "/campaigns/sanda-numba-awidin.jpg",
    platforms: ["instagram"],
    rpm: "LKR 150 / 1K",
    budget: "LKR 210K",
    badge: "new",
  },
  {
    id: "18-wannam",
    title: "18 Wannam",
    artist: "Yuki Beats · Ravi Jay",
    coverUrl: "/campaigns/18-wannam.jpg",
    platforms: ["tiktok", "facebook"],
    rpm: "LKR 225 / 1K",
    budget: "LKR 380K",
    badge: "trending",
  },
  {
    id: "mata-aye-ona",
    title: "Mata Aye Ona",
    artist: "Raveen Tharuka",
    coverUrl: "/campaigns/mata-aye-ona.jpg",
    platforms: ["tiktok"],
    rpm: "LKR 200 / 1K",
    budget: "LKR 275K",
    badge: "high_payout",
  },
  {
    id: "ada-ape-thaththa",
    title: "Ada Ape Thaththa",
    artist: "Funky Dirt",
    coverUrl: "/campaigns/ada-ape-thaththa.jpg",
    platforms: ["tiktok", "instagram", "facebook"],
    rpm: "LKR 165 / 1K",
    budget: "LKR 190K",
    badge: "new",
  },
  {
    id: "dewaduthiyak",
    title: "Dewaduthiyak",
    artist: "Mihiran",
    coverUrl: "/campaigns/dewaduthiyak.jpg",
    platforms: ["instagram", "facebook"],
    rpm: "LKR 210 / 1K",
    budget: "LKR 300K",
    badge: "trending",
  },
  {
    id: "maga-haree",
    title: "Maga Haree",
    artist: "Mihiran",
    coverUrl: "/campaigns/maga-haree.jpg",
    platforms: ["tiktok", "instagram"],
    rpm: "LKR 190 / 1K",
    budget: "LKR 240K",
    badge: "high_payout",
  },
];

const PLATFORM_FILTERS: readonly {
  id: PlatformFilter;
  label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "tiktok", label: "TikTok" },
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
];

function badgeLabel(badge: CampaignBadge) {
  if (badge === "trending") return "Trending";
  if (badge === "high_payout") return "High Payout";
  return "New";
}

function BadgeIcon({ badge }: { badge: CampaignBadge }) {
  if (badge === "trending") {
    return <TrendingUp className="size-3" strokeWidth={1.75} />;
  }
  if (badge === "high_payout") {
    return <Sparkles className="size-3" strokeWidth={1.75} />;
  }
  return <Radio className="size-3" strokeWidth={1.75} />;
}

function PlatformIcon({ platform }: { platform: CampaignPlatform }) {
  if (platform === "instagram") {
    return <InstagramGlyph className="size-3" />;
  }
  return <Music2 className="size-3" strokeWidth={1.75} />;
}

function CampaignCard({
  campaign,
  index,
}: {
  campaign: Campaign;
  index: number;
}) {
  const primaryPlatform = campaign.platforms[0] ?? "tiktok";

  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      className="group relative"
    >
      <Link
        href={`/signup?role=creator&campaign=${encodeURIComponent(campaign.id)}`}
        className="block overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#0b0f19] shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition duration-300 hover:border-white/15 hover:shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={campaign.coverUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-105"
            priority={index < 4}
          />

          <div
            className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent opacity-60"
            aria-hidden="true"
          />

          {/* Top badges */}
          <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-md">
              <PlatformIcon platform={primaryPlatform} />
              {primaryPlatform === "tiktok"
                ? "TikTok"
                : primaryPlatform === "instagram"
                  ? "Instagram"
                  : "Facebook"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white backdrop-blur-md">
              <BadgeIcon badge={campaign.badge} />
              {badgeLabel(campaign.badge)}
            </span>
          </div>

          {/* Bottom content */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <p className="text-[11px] font-medium tracking-[0.16em] text-slate-400 uppercase">
              {campaign.artist}
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {campaign.title}
            </h2>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  RPM
                </p>
                <p className="mt-1 text-sm font-semibold text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.45)]">
                  {campaign.rpm}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  Budget
                </p>
                <p className="mt-1 text-sm font-medium text-slate-300">
                  {campaign.budget}
                </p>
              </div>
            </div>

            <div className="mt-5 max-h-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-hover:max-h-14 group-hover:opacity-100">
              <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black shadow-[0_0_30px_rgba(255,255,255,0.15)]">
                Join Campaign
                <ArrowRight className="size-4" strokeWidth={1.75} />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function LiveCampaignsView() {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<PlatformFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAMPAIGNS.filter((campaign) => {
      const matchesPlatform =
        platform === "all" || campaign.platforms.includes(platform);
      const matchesQuery =
        !q ||
        campaign.title.toLowerCase().includes(q) ||
        campaign.artist.toLowerCase().includes(q);
      return matchesPlatform && matchesQuery;
    });
  }, [query, platform]);

  return (
    <ExplainerShell className="bg-[#0b0f19] text-white">
      <Navbar />
      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 40% at 50% -10%, rgba(99,102,241,0.18), transparent), radial-gradient(ellipse 40% 30% at 90% 20%, rgba(16,185,129,0.08), transparent)",
          }}
        />

        <section className="relative mx-auto max-w-7xl px-6 pb-10 pt-32 sm:px-8 sm:pt-36">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-slate-500 uppercase"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
              </span>
              Live now
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-4 text-balance text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl"
            >
              Live Campaigns
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
            >
              Discover trending tracks and start earning immediately.
            </motion.p>

            {/* Filter bar */}
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:flex-row sm:items-center sm:p-2.5"
            >
              <label className="relative flex min-w-0 flex-1 items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 size-4 text-slate-500"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tracks or artists…"
                  className="w-full rounded-xl border-0 bg-transparent py-3 pr-4 pl-10 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </label>

              <div className="hidden h-8 w-px bg-white/10 sm:block" />

              <div className="flex items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:pb-0">
                <Filter
                  className="ml-2 size-3.5 shrink-0 text-slate-500 sm:ml-0"
                  strokeWidth={1.75}
                />
                {PLATFORM_FILTERS.map((item) => {
                  const selected = platform === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPlatform(item.id)}
                      className={[
                        "shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition",
                        selected
                          ? "bg-white text-black"
                          : "text-slate-400 hover:bg-white/5 hover:text-white",
                      ].join(" ")}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="relative mx-auto max-w-7xl px-6 pb-28 sm:px-8">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
              <p className="text-sm text-slate-400">
                No campaigns match your search. Try another track or platform.
              </p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6"
            >
              {filtered.map((campaign, index) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  index={index}
                />
              ))}
            </motion.div>
          )}
        </section>
      </main>
      <Footer />
    </ExplainerShell>
  );
}
