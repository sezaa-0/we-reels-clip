"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

type ShowcaseClip = {
  id: string;
  src: string;
  label: string;
};

const CLIPS: readonly ShowcaseClip[] = [
  { id: "beat-synced", src: "/videos/clip1.mp4", label: "Beat-synced Reel" },
  {
    id: "creator-spotlight",
    src: "/videos/clip2.mp4",
    label: "Creator Spotlight",
  },
  { id: "campaign-drop", src: "/videos/clip3.mp4", label: "Campaign Drop" },
  { id: "stage-takeover", src: "/videos/clip1.mp4", label: "Stage Takeover" },
  { id: "night-session", src: "/videos/clip2.mp4", label: "Night Session" },
];

const spring = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
};

function DynamicIslandPhone({
  src,
  label,
  isActive,
  soundOn,
  onToggleSound,
  onEnded,
}: {
  src: string;
  label: string;
  isActive: boolean;
  soundOn: boolean;
  onToggleSound: () => void;
  onEnded: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const backdropRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const foreground = videoRef.current;
    const backdrop = backdropRef.current;
    if (!foreground) return;

    foreground.muted = !soundOn || !isActive;
    if (backdrop) backdrop.muted = true;

    if (isActive) {
      foreground.currentTime = 0;
      if (backdrop) backdrop.currentTime = 0;
      void foreground.play().catch(() => {});
      void backdrop?.play().catch(() => {});
    } else {
      foreground.pause();
      foreground.currentTime = 0;
      backdrop?.pause();
      if (backdrop) backdrop.currentTime = 0;
    }
  }, [isActive, src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isActive) return;
    el.muted = !soundOn;
  }, [soundOn, isActive]);

  return (
    <div className="relative aspect-[9/16] w-52 sm:w-60 md:w-64 lg:w-72">
      {/* Ultra-thin glass/metal rim */}
      <div className="relative h-full w-full rounded-[2.5rem] bg-gradient-to-b from-white/40 via-white/5 to-white/20 p-[2px] shadow-[0_0_40px_rgba(255,255,255,0.1)] backdrop-blur-md">
        {/* Edge-to-edge inner screen */}
        <div className="relative h-full w-full overflow-hidden rounded-[2.4rem] border-[4px] border-[#0a0a0a] bg-black shadow-inner">
          {/* Samsung Galaxy S24 Ultra Style Camera */}
          <div className="absolute top-3 left-1/2 z-30 flex h-[18px] w-[18px] -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-[0.5px] border-white/10 bg-[#050505] shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]">
            <div className="h-2 w-2 rounded-full bg-blue-900/30" />
            <div className="absolute top-[3px] right-[4px] h-[2px] w-[2px] rounded-full bg-white/60 blur-[0.5px]" />
          </div>

          {/* Dual-layer cinematic video */}
          <div className="absolute inset-0 overflow-hidden rounded-[2.4rem] bg-[#050505]">
            <video
              ref={backdropRef}
              src={src}
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
              muted
              loop
              playsInline
              preload={isActive ? "auto" : "metadata"}
              aria-hidden="true"
            />
            <video
              ref={videoRef}
              className="relative z-10 h-full w-full object-contain drop-shadow-2xl"
              muted={!soundOn || !isActive}
              playsInline
              preload={isActive ? "auto" : "metadata"}
              autoPlay={isActive}
              onEnded={() => {
                if (isActive) onEnded();
              }}
              aria-label={label}
            >
              <source src={src} type="video/mp4" />
            </video>
          </div>
        </div>

        <span className="absolute top-10 right-3 z-[35] flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md">
          <svg
            stroke="currentColor"
            fill="currentColor"
            strokeWidth="0"
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>

        {isActive ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleSound();
            }}
            className="absolute bottom-5 left-1/2 z-[35] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-medium whitespace-nowrap text-white backdrop-blur-md transition-colors hover:bg-black/80"
          >
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {soundOn ? (
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              ) : (
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
              )}
            </svg>
            {soundOn ? "Sound on" : "Tap for sound"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function InteractiveFeatureShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const total = CLIPS.length;

  const orderedIndices = useMemo(() => {
    const farLeft = (activeIndex + total - 2) % total;
    const nearLeft = (activeIndex + total - 1) % total;
    const nearRight = (activeIndex + 1) % total;
    const farRight = (activeIndex + 2) % total;
    return [farLeft, nearLeft, activeIndex, nearRight, farRight] as const;
  }, [activeIndex, total]);

  function selectIndex(index: number) {
    setActiveIndex(index);
    setSoundOn(false);
  }

  function advanceToNext() {
    setActiveIndex((prev) => (prev + 1) % total);
    setSoundOn(false);
  }

  return (
    <section
      className="overflow-hidden bg-transparent"
      aria-labelledby="video-showcase-title"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 md:py-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-medium tracking-widest text-[#6366F1] uppercase">
            Made with Reeling
          </p>
          <h2
            id="video-showcase-title"
            className="mb-10 text-3xl font-bold text-white md:mb-12 md:text-5xl"
          >
            Viral Content, Created Natively.
          </h2>
        </div>

        <div className="relative mx-auto flex w-full max-w-6xl items-center justify-center overflow-x-auto hide-scrollbar">
          <div className="flex items-center justify-center px-2 py-4">
            {orderedIndices.map((clipIndex, position) => {
              const clip = CLIPS[clipIndex]!;
              const distanceFromCenter = Math.abs(position - 2);
              const isCenter = distanceFromCenter === 0;

              return (
                <motion.div
                  key={clip.id}
                  layout
                  transition={spring}
                  initial={false}
                  animate={{
                    scale: isCenter ? 1 : distanceFromCenter === 1 ? 0.88 : 0.78,
                    opacity: isCenter ? 1 : distanceFromCenter === 1 ? 0.55 : 0.35,
                    filter: isCenter
                      ? "blur(0px)"
                      : distanceFromCenter === 1
                        ? "blur(1.5px)"
                        : "blur(2.5px)",
                    zIndex: isCenter ? 30 : distanceFromCenter === 1 ? 20 : 10,
                  }}
                  className={`relative shrink-0 ${
                    isCenter
                      ? "mx-[-1.25rem] cursor-default sm:mx-[-1.75rem]"
                      : "mx-[-1.25rem] cursor-pointer sm:mx-[-1.75rem]"
                  }`}
                  onClick={() => {
                    if (!isCenter) selectIndex(clipIndex);
                  }}
                  onKeyDown={(event) => {
                    if (
                      !isCenter &&
                      (event.key === "Enter" || event.key === " ")
                    ) {
                      event.preventDefault();
                      selectIndex(clipIndex);
                    }
                  }}
                  role={isCenter ? undefined : "button"}
                  tabIndex={isCenter ? undefined : 0}
                  aria-label={
                    isCenter ? `Playing ${clip.label}` : `Show ${clip.label}`
                  }
                >
                  <DynamicIslandPhone
                    src={clip.src}
                    label={clip.label}
                    isActive={isCenter}
                    soundOn={soundOn && isCenter}
                    onToggleSound={() => setSoundOn((v) => !v)}
                    onEnded={advanceToNext}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
