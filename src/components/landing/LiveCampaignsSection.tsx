"use client";

import { fadeUp, stagger } from "@/components/pages/explainer-shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type CampaignTone = "platinum" | "obsidian" | "indigo";

type FeaturedCampaign = {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  rpm: string;
  status: string;
  tone: CampaignTone;
};

/** Real Sri Lankan singles + official cover art (local for reliable preview). */
const FEATURED_CAMPAIGNS: readonly FeaturedCampaign[] = [
  {
    id: "mulawe",
    title: "Mulawe",
    artist: "Mihiran",
    coverUrl: "/campaigns/mulawe.jpg",
    rpm: "LKR 250 / 1K",
    status: "Hot",
    tone: "platinum",
  },
  {
    id: "le-nasiye-ma",
    title: "Le Nasiye Ma",
    artist: "Pamith Mandiv",
    coverUrl: "/campaigns/le-nasiye-ma.jpg",
    rpm: "LKR 180 / 1K",
    status: "Open",
    tone: "indigo",
  },
  {
    id: "sanda-numba-awidin",
    title: "Sanda Numba Awidin",
    artist: "Uvindu Ayshcharya",
    coverUrl: "/campaigns/sanda-numba-awidin.jpg",
    rpm: "LKR 150 / 1K",
    status: "New",
    tone: "obsidian",
  },
  {
    id: "18-wannam",
    title: "18 Wannam",
    artist: "Yuki Beats · Ravi Jay",
    coverUrl: "/campaigns/18-wannam.jpg",
    rpm: "LKR 225 / 1K",
    status: "Hot",
    tone: "platinum",
  },
  {
    id: "mata-aye-ona",
    title: "Mata Aye Ona",
    artist: "Raveen Tharuka",
    coverUrl: "/campaigns/mata-aye-ona.jpg",
    rpm: "LKR 200 / 1K",
    status: "Open",
    tone: "indigo",
  },
  {
    id: "ada-ape-thaththa",
    title: "Ada Ape Thaththa",
    artist: "Funky Dirt",
    coverUrl: "/campaigns/ada-ape-thaththa.jpg",
    rpm: "LKR 165 / 1K",
    status: "New",
    tone: "obsidian",
  },
];

const toneRing: Record<CampaignTone, string> = {
  platinum:
    "from-white/45 via-white/10 to-white/5 group-hover:from-white/55",
  indigo:
    "from-primary/50 via-white/10 to-white/5 group-hover:from-primary/60",
  obsidian:
    "from-white/25 via-white/8 to-transparent group-hover:from-white/35",
};

function signupHref(id: string) {
  return `/signup?role=creator&campaign=${encodeURIComponent(id)}`;
}

function LuxuryCampaignCard({
  campaign,
  size = "regular",
}: {
  campaign: FeaturedCampaign;
  size?: "hero" | "regular" | "compact";
}) {
  const reduce = useReducedMotion();
  const isHero = size === "hero";
  const isCompact = size === "compact";

  return (
    <motion.article
      variants={fadeUp}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="group relative h-full"
    >
      <Link
        href={signupHref(campaign.id)}
        className="relative flex h-full outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`Join ${campaign.title} by ${campaign.artist}`}
      >
        {/* Luminous metal rim */}
        <div
          className={`relative h-full w-full overflow-hidden rounded-[1.35rem] bg-gradient-to-br p-px transition-[background] duration-500 sm:rounded-[1.6rem] ${toneRing[campaign.tone]}`}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[1.3rem] bg-[#07080c] sm:rounded-[1.55rem]">
            <div
              className={`relative w-full overflow-hidden ${
                isHero
                  ? "min-h-[22rem] aspect-[4/5] sm:min-h-[28rem] lg:aspect-auto lg:h-full lg:min-h-[32rem]"
                  : isCompact
                    ? "aspect-[5/4] sm:aspect-[4/3]"
                    : "aspect-[3/4]"
              }`}
            >
              <Image
                src={campaign.coverUrl}
                alt={`${campaign.title} cover art`}
                fill
                sizes={
                  isHero
                    ? "(max-width: 1024px) 100vw, 55vw"
                    : "(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 28vw"
                }
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                priority={isHero}
              />

              {/* Depth washes — soft, not muddy */}
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,0.14),transparent_45%)]"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                aria-hidden="true"
              />

              {/* Specular edge */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/12 to-transparent opacity-80"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase">
                  {campaign.status}
                </span>
                <span className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/80 backdrop-blur-sm transition-all duration-300 group-hover:border-white/35 group-hover:bg-white group-hover:text-black">
                  <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
                </span>
              </div>

              <div
                className={`absolute inset-x-0 bottom-0 ${
                  isHero ? "p-5 sm:p-7 md:p-8" : "p-4 sm:p-5"
                }`}
              >
                <p
                  className={`font-mono tracking-[0.18em] text-white/55 uppercase ${
                    isHero ? "text-[10px] sm:text-[11px]" : "text-[9px] sm:text-[10px]"
                  }`}
                >
                  {campaign.rpm}
                </p>
                <h3
                  className={`mt-1.5 font-semibold tracking-tight text-white ${
                    isHero
                      ? "text-2xl sm:text-3xl md:text-4xl"
                      : isCompact
                        ? "text-lg sm:text-xl"
                        : "text-xl sm:text-2xl"
                  }`}
                >
                  {campaign.title}
                </h3>
                <p
                  className={`mt-1 text-white/55 ${
                    isHero ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                  }`}
                >
                  {campaign.artist}
                </p>

                <div
                  className={`overflow-hidden transition-all duration-500 ease-out ${
                    isHero
                      ? "mt-5 max-h-12 opacity-100"
                      : "mt-0 max-h-0 opacity-0 group-hover:mt-4 group-hover:max-h-12 group-hover:opacity-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black sm:text-sm">
                    Join campaign
                    <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function LiveCampaignsSection() {
  const [hero, second, third, ...rail] = FEATURED_CAMPAIGNS;

  return (
    <section
      id="campaigns"
      className="relative overflow-hidden bg-transparent py-20 md:py-28"
      aria-labelledby="trending-campaigns-title"
    >
      <div
        className="pointer-events-none absolute top-16 left-[12%] h-72 w-72 rounded-full bg-primary/[0.09] blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[8%] bottom-24 h-64 w-64 rounded-full bg-white/[0.04] blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={stagger}
          className="mx-auto mb-12 max-w-2xl text-center md:mb-16"
        >
          <motion.p
            variants={fadeUp}
            className="mb-3 font-mono text-[10px] tracking-[0.22em] text-primary uppercase sm:text-xs"
          >
            Live Campaigns
          </motion.p>
          <motion.h2
            id="trending-campaigns-title"
            variants={fadeUp}
            className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
          >
            Campaigns Worth Creating For.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base"
          >
            Premium artist briefs. Verified views. Instant LKR payouts.
          </motion.p>
        </motion.div>

        {/* Luxury bento — hero + stacked pair */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={stagger}
          className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 lg:gap-6"
        >
          {hero ? (
            <div className="lg:col-span-7 lg:row-span-2">
              <LuxuryCampaignCard campaign={hero} size="hero" />
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-5 lg:grid-cols-1 lg:gap-6">
            {second ? (
              <LuxuryCampaignCard campaign={second} size="compact" />
            ) : null}
            {third ? (
              <LuxuryCampaignCard campaign={third} size="compact" />
            ) : null}
          </div>
        </motion.div>

        {/* Premium portrait rail */}
        {rail.length > 0 ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="mt-4 sm:mt-5 lg:mt-6"
          >
            <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 hide-scrollbar sm:-mx-8 sm:gap-5 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
              {rail.map((campaign) => (
                <div
                  key={campaign.id}
                  className="w-[72%] max-w-xs shrink-0 sm:w-[46%] lg:w-auto lg:max-w-none"
                >
                  <LuxuryCampaignCard campaign={campaign} />
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="mt-12 flex justify-center md:mt-14"
        >
          <Link
            href="/campaigns"
            className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/[0.06]"
          >
            Explore all campaigns
            <ArrowUpRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
