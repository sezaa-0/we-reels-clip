"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

type ShowcaseArtist = {
  name: string;
  image: string;
};

/** Official artist portraits from Spotify / Deezer. */
const BASE_ARTISTS: readonly ShowcaseArtist[] = [
  {
    name: "Mihiran",
    image:
      "https://cdn-images.dzcdn.net/images/artist/fc257f26e983979944ab2d2ca914295e/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Pamith Mandiv",
    image:
      "https://cdn-images.dzcdn.net/images/artist/789544ab333214ca272bc0db9bc95036/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Uvindu Ayshcharya",
    image:
      "https://cdn-images.dzcdn.net/images/artist/c999abb5e4f22cbefa87d3808d91596d/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Yuki Beats",
    image:
      "https://image-cdn-fa.spotifycdn.com/image/ab67616100005174415b9ec2ef55b5a7c6432724",
  },
  {
    name: "Ravi Jay",
    image:
      "https://cdn-images.dzcdn.net/images/artist/d850207765e01c3aec076d05aee70b11/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Rashan Balasooriya",
    image:
      "https://cdn-images.dzcdn.net/images/artist/01386449c94c5cf22f99e3dd1f4d5aba/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Mahiru Senarathne",
    image:
      "https://cdn-images.dzcdn.net/images/artist/5d39440700620a8c9381df2788e992f8/500x500-000000-80-0-0.jpg",
  },
  {
    name: "Raveen Tharuka",
    image:
      "https://image-cdn-ak.spotifycdn.com/image/ab67616100005174a41c72963a3498da7e38f90b",
  },
  {
    name: "Funky Dirt",
    image:
      "https://image-cdn-ak.spotifycdn.com/image/ab67616100005174ad725a1e7fdbdac01e843f93",
  },
  {
    name: "Dilu Beats",
    image:
      "https://cdn-images.dzcdn.net/images/artist/a8e586fa377fc3716afd1df54160d8ea/500x500-000000-80-0-0.jpg",
  },
];

/** More cards → tighter spacing along the same arch. */
const ARTISTS: ShowcaseArtist[] = [
  ...BASE_ARTISTS,
  ...BASE_ARTISTS.map((a) => ({
    ...a,
    name: `${a.name} ·`,
  })),
];

/**
 * Taller + wider ellipse. Origin = text bottom center.
 * Half starts left / ends right on that baseline.
 */
const ELLIPSE = {
  mobile: { rx: 210, ry: 280 },
  tablet: { rx: 360, ry: 380 },
  desktop: { rx: 520, ry: 440 },
} as const;

type EllipseAxes = (typeof ELLIPSE)[keyof typeof ELLIPSE];

/** Hide cards that would sit on top of the copy (center bowl). */
const TEXT_SAFE = {
  mobile: { halfW: 130, top: -210 },
  tablet: { halfW: 200, top: -240 },
  desktop: { halfW: 260, top: -260 },
} as const;

type TextSafeZone = (typeof TEXT_SAFE)[keyof typeof TEXT_SAFE];

const ORBIT_MS = 60_000;

function readAxes() {
  if (typeof window === "undefined") return ELLIPSE.desktop;
  if (window.matchMedia("(min-width: 1024px)").matches) return ELLIPSE.desktop;
  if (window.matchMedia("(min-width: 640px)").matches) return ELLIPSE.tablet;
  return ELLIPSE.mobile;
}

function readSafe() {
  if (typeof window === "undefined") return TEXT_SAFE.desktop;
  if (window.matchMedia("(min-width: 1024px)").matches) return TEXT_SAFE.desktop;
  if (window.matchMedia("(min-width: 640px)").matches) return TEXT_SAFE.tablet;
  return TEXT_SAFE.mobile;
}

function archOpacity(cosTheta: number) {
  if (cosTheta <= 0) return 0;
  if (cosTheta < 0.1) return cosTheta / 0.1;
  return 1;
}

export function ArtistShowcase() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const axesRef = useRef<EllipseAxes>(ELLIPSE.desktop);
  const safeRef = useRef<TextSafeZone>(TEXT_SAFE.desktop);

  useEffect(() => {
    axesRef.current = readAxes();
    safeRef.current = readSafe();

    const onResize = () => {
      axesRef.current = readAxes();
      safeRef.current = readSafe();
    };
    window.addEventListener("resize", onResize);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const total = ARTISTS.length;

    const place = (orbitDeg: number) => {
      const { rx, ry } = axesRef.current;
      const safe = safeRef.current;

      cardRefs.current.forEach((el, index) => {
        if (!el) return;
        const deg = (((index * 360) / total + orbitDeg) * Math.PI) / 180;
        const cos = Math.cos(deg);
        const x = rx * Math.sin(deg);
        const y = -ry * cos;

        let opacity = archOpacity(cos);

        // Keep the center bowl clear — no cards over the typography
        const overText =
          Math.abs(x) < safe.halfW && y > safe.top && y < 24;
        if (overText) opacity = 0;

        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        el.style.opacity = String(opacity);
        el.style.pointerEvents = opacity > 0.45 ? "auto" : "none";
        el.style.zIndex = String(Math.round(10 + cos * 10));
      });
    };

    if (reduce.matches) {
      place(0);
      return () => window.removeEventListener("resize", onResize);
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const orbit = (((now - start) % ORBIT_MS) / ORBIT_MS) * 360;
      place(orbit);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      aria-labelledby="artist-showcase-title"
      className="relative z-0 w-full overflow-hidden bg-transparent pt-4 pb-20 md:pt-6 md:pb-24"
    >
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4">
        {/* Room for the taller arch above the copy */}
        <div
          className="w-full shrink-0"
          style={{ height: "min(58vw, 460px)" }}
          aria-hidden="true"
        />

        {/* Full-width stage so the wide arch is not clipped by the text column */}
        <div className="relative w-full">
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-0 w-0"
            aria-hidden="true"
          >
            {ARTISTS.map((artist, index) => (
              <div
                key={`${artist.name}-${index}`}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className="absolute top-0 left-0 will-change-transform"
                style={{
                  transform: "translate(-50%, -50%)",
                  opacity: 0,
                }}
              >
                <div className="group relative h-16 w-16 cursor-pointer overflow-hidden rounded-2xl bg-[#111318] ring-1 ring-white/10 shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all duration-300 hover:scale-105 hover:ring-white/25 hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] sm:h-[4.75rem] sm:w-[4.75rem] sm:rounded-[1.25rem] md:h-24 md:w-24 md:rounded-3xl">
                  <img
                    src={artist.image}
                    alt={artist.name.replace(" ·", "")}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Soft top highlight — modern glass edge, no neon glow */}
                  <span
                    className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/15 via-transparent to-black/25"
                    aria-hidden="true"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pointer-events-none relative z-20 mx-auto flex max-w-xl flex-col items-center text-center md:max-w-2xl">
            <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-primary uppercase sm:text-xs">
              Artists Showcase
            </p>
            <h2
              id="artist-showcase-title"
              className="mb-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl"
            >
              The voices powering Sri Lanka&apos;s next hits.
            </h2>
            <p className="mb-8 max-w-md text-sm leading-relaxed text-muted-foreground md:max-w-xl md:text-base">
              A highly curated showcase of verified WE REELS artists. The same
              network that turns reels into revenue.
            </p>
            <Link
              href="/signup?role=artist"
              className="pointer-events-auto rounded-full bg-white px-7 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-105"
            >
              Launch Campaign
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
