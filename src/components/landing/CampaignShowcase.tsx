"use client";

import { motion } from "framer-motion";
import {
  Clapperboard,
  Lock,
  Pause,
  Play,
  Radio,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const campaigns = [
  {
    title: "Midnight Colombo",
    artist: "Yohani",
    genre: "Alt Pop",
    rate: "LKR 250 / 1k views",
    color: "from-indigo-500/70 via-purple-500/30 to-transparent",
    cover:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=85",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    title: "Island Frequency",
    artist: "DILU Beats",
    genre: "Afro House",
    rate: "LKR 320 / 1k views",
    color: "from-emerald-500/60 via-cyan-500/25 to-transparent",
    cover:
      "https://images.unsplash.com/photo-1524650359799-842906ca1c06?auto=format&fit=crop&w=800&q=85",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    title: "Neon Kandy",
    artist: "Costa",
    genre: "Hip Hop",
    rate: "LKR 400 / 1k views",
    color: "from-rose-500/65 via-orange-500/25 to-transparent",
    cover:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=85",
    audio:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
] as const;

function AudioPreview({ src, title }: { src: string; title: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function stopPreview() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }

  async function togglePreview() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      stopPreview();
      return;
    }

    audio.currentTime = 0;

    try {
      await audio.play();
      setIsPlaying(true);
      timeoutRef.current = setTimeout(stopPreview, 3000);
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-black/25 p-2.5 backdrop-blur-sm">
      <audio ref={audioRef} src={src} preload="metadata" onEnded={stopPreview} />
      <button
        type="button"
        onClick={togglePreview}
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-black transition-transform hover:scale-105"
        aria-label={`${isPlaying ? "Pause" : "Play"} 3 second preview of ${title}`}
      >
        {isPlaying ? (
          <Pause className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Play
            className="ml-0.5 size-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-200">
            Audio preview
          </span>
          <span className="text-[10px] text-slate-500">3 sec</span>
        </div>
        <div className="mt-2 flex h-3 items-center gap-0.5">
          {[6, 10, 7, 12, 8, 5, 11, 7, 9, 5, 8, 12, 6, 9, 4, 7].map(
            (height, index) => (
              <span
                key={`${height}-${index}`}
                className={`w-0.5 rounded-full ${
                  isPlaying ? "animate-pulse bg-[#6366F1]" : "bg-slate-700"
                }`}
                style={{ height }}
              />
            ),
          )}
        </div>
      </div>
      <Volume2
        className="size-3.5 text-slate-600"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}

export function CampaignShowcase() {
  return (
    <section
      id="campaigns"
      className="border-y border-[#1E293B] bg-[#0D0F14] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#6366F1]">
              <Radio className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              Live campaigns
            </div>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
              Find your next sound.
              <span className="text-slate-500"> Make every post count.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-500">
            Preview active tracks now. Create a free account to reveal campaign
            rates and start earning.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {campaigns.map((campaign, index) => (
            <motion.article
              key={campaign.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              whileHover={{ y: -5 }}
              className="group overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111318] shadow-[0_20px_60px_rgba(0,0,0,0.18)] transition-colors hover:border-slate-700"
            >
              <div
                className="relative aspect-[4/3] bg-cover bg-center"
                style={{ backgroundImage: `url("${campaign.cover}")` }}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${campaign.color}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111318] via-transparent to-black/10" />
                <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                  <Clapperboard
                    className="size-3"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  Video snippet ready
                </div>
                <div className="absolute inset-x-4 bottom-4">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/60">
                    {campaign.genre}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight text-white">
                    {campaign.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-white/65">
                    {campaign.artist}
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-4">
                <AudioPreview src={campaign.audio} title={campaign.title} />

                <button
                  type="button"
                  className="group/rate relative flex w-full items-center justify-between overflow-visible rounded-xl border border-[#1E293B] bg-[#0B0D12] px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366F1]"
                  aria-label="Unlock pay rates with free creator signup"
                >
                  <span>
                    <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-slate-600">
                      Creator pay rate
                    </span>
                    <span className="mt-1 block select-none text-sm font-semibold text-[#10B981] blur-md">
                      {campaign.rate}
                    </span>
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-lg border border-[#1E293B] bg-[#111318] text-slate-400 transition-colors group-hover/rate:text-white">
                    <Lock
                      className="size-3.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>

                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-20 w-max max-w-[15rem] -translate-x-1/2 translate-y-1 rounded-lg border border-[#1E293B] bg-[#171A22] px-3 py-2 text-center text-xs font-medium text-slate-200 opacity-0 shadow-xl transition-all group-hover/rate:translate-y-0 group-hover/rate:opacity-100 group-focus-visible/rate:translate-y-0 group-focus-visible/rate:opacity-100"
                  >
                    Unlock Pay Rates
                    <span className="block font-normal text-slate-500">
                      Free Creator Signup
                    </span>
                  </span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
