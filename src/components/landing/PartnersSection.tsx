"use client";

import { useId } from "react";

type BrandId =
  | "tiktok"
  | "instagram"
  | "facebook"
  | "spotify"
  | "apple-music"
  | "labels"
  | "visa"
  | "mastercard"
  | "stripe"
  | "bank-transfer";

type MarqueeBrand = {
  id: BrandId;
  name: string;
  shadow: string;
};

const ECOSYSTEM_BRANDS: readonly MarqueeBrand[] = [
  {
    id: "tiktok",
    name: "TikTok",
    shadow: "drop-shadow(0 0 18px rgba(254,44,85,0.55))",
  },
  {
    id: "instagram",
    name: "Instagram",
    shadow: "drop-shadow(0 0 18px rgba(225,48,108,0.55))",
  },
  {
    id: "facebook",
    name: "Facebook",
    shadow: "drop-shadow(0 0 18px rgba(24,119,242,0.55))",
  },
  {
    id: "spotify",
    name: "Spotify",
    shadow: "drop-shadow(0 0 18px rgba(29,185,84,0.55))",
  },
  {
    id: "apple-music",
    name: "Apple Music",
    shadow: "drop-shadow(0 0 18px rgba(250,35,59,0.55))",
  },
  {
    id: "labels",
    name: "Music Labels",
    shadow: "drop-shadow(0 0 18px rgba(245,158,11,0.5))",
  },
  {
    id: "visa",
    name: "Visa",
    shadow: "drop-shadow(0 0 18px rgba(247,182,0,0.5))",
  },
  {
    id: "mastercard",
    name: "Mastercard",
    shadow: "drop-shadow(0 0 18px rgba(235,0,27,0.5))",
  },
  {
    id: "stripe",
    name: "Stripe",
    shadow: "drop-shadow(0 0 18px rgba(99,91,255,0.55))",
  },
  {
    id: "bank-transfer",
    name: "Bank Transfer",
    shadow: "drop-shadow(0 0 18px rgba(16,185,129,0.5))",
  },
];

/** Replace these placeholder lockups with official brand SVG assets. */
const lockupClass =
  "h-7 w-auto shrink-0 sm:h-8 md:h-9 [min-width:120px] [max-width:160px]";

function BrandLockup({ id, label }: { id: BrandId; label: string }) {
  const uid = useId().replace(/:/g, "");

  switch (id) {
    case "tiktok":
      return (
        <svg
          viewBox="0 0 140 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <path
            d="M18.5 4.5c.45 2.4 1.75 3.7 4.05 3.95v2.35c-1.42-.08-2.68-.53-3.7-1.35v5.05a5.05 5.05 0 1 1-4.35-5v2.55a2.55 2.55 0 1 0 1.8 2.45V4.5h2.2Z"
            fill="#25F4EE"
          />
          <path
            d="M17.2 3.2c.45 2.4 1.75 3.7 4.05 3.95v2.35c-1.42-.08-2.68-.53-3.7-1.35v5.05a5.05 5.05 0 1 1-4.35-5v2.55a2.55 2.55 0 1 0 1.8 2.45V3.2h2.2Z"
            fill="#FE2C55"
          />
          <path
            d="M17.8 3.8c.45 2.4 1.75 3.7 4.05 3.95v2.35c-1.42-.08-2.68-.53-3.7-1.35v5.05a5.05 5.05 0 1 1-4.35-5v2.55a2.55 2.55 0 1 0 1.8 2.45V3.8h2.2Z"
            fill="#FFFFFF"
          />
          <text
            x="36"
            y="22"
            fill="#FFFFFF"
            fontFamily="Arial Black, Arial, sans-serif"
            fontSize="17"
            fontWeight="900"
            letterSpacing="-0.5"
          >
            TikTok
          </text>
        </svg>
      );

    case "instagram":
      return (
        <svg
          viewBox="0 0 150 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <defs>
            <radialGradient id={`ig-lock-${uid}`} cx="30%" cy="107%" r="150%">
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" />
              <stop offset="60%" stopColor="#D6249F" />
              <stop offset="90%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect
            x="2"
            y="4"
            width="24"
            height="24"
            rx="6.5"
            fill={`url(#ig-lock-${uid})`}
          />
          <circle cx="14" cy="16" r="5.2" stroke="#fff" strokeWidth="2" />
          <circle cx="20.5" cy="9.5" r="1.3" fill="#fff" />
          <text
            x="34"
            y="21.5"
            fill="#FFFFFF"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="15.5"
            fontWeight="600"
            fontStyle="italic"
            letterSpacing="0.2"
          >
            Instagram
          </text>
        </svg>
      );

    case "facebook":
      return (
        <svg
          viewBox="0 0 145 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <circle cx="16" cy="16" r="13" fill="#1877F2" />
          <path
            d="M17.2 24.5v-7.2h2.4l.35-2.85h-2.75V12.2c0-.85.24-1.42 1.48-1.42h1.47V8.35c-.25 0-1.1-.1-2.15-.1-2.15 0-3.65 1.35-3.65 3.75v2.2H11.5v2.85h2.4v7.2h3.3Z"
            fill="#FFFFFF"
          />
          <text
            x="34"
            y="21.5"
            fill="#1877F2"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="16"
            fontWeight="700"
            letterSpacing="-0.3"
          >
            facebook
          </text>
        </svg>
      );

    case "spotify":
      return (
        <svg
          viewBox="0 0 130 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <circle cx="16" cy="16" r="13" fill="#1DB954" />
          <path
            d="M21.2 11.8c-2.05-1.22-5.42-1.33-7.38-.73a.65.65 0 1 1-.37-1.25c2.27-.67 6.03-.55 8.43.88a.65.65 0 1 1-.68 1.1Zm-.22 2.22a.54.54 0 0 1-.75.17c-1.7-1.05-4.3-1.35-6.32-.74a.55.55 0 0 1-.31-1.05c2.3-.7 5.18-.36 7.2.88.26.16.35.49.18.74Zm-.87 2.14a.43.43 0 0 1-.6.14c-1.48-.9-3.35-1.12-5.55-.61a.43.43 0 1 1-.2-.84c2.42-.56 4.5-.31 6.2.73.21.13.28.4.15.58Z"
            fill="#121212"
          />
          <text
            x="34"
            y="21.5"
            fill="#1DB954"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="16.5"
            fontWeight="700"
            letterSpacing="-0.2"
          >
            Spotify
          </text>
        </svg>
      );

    case "apple-music":
      return (
        <svg
          viewBox="0 0 155 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <defs>
            <linearGradient id={`am-lock-${uid}`} x1="4" y1="2" x2="28" y2="30">
              <stop offset="0%" stopColor="#FB5C74" />
              <stop offset="100%" stopColor="#FA233B" />
            </linearGradient>
          </defs>
          <rect
            x="2"
            y="4"
            width="24"
            height="24"
            rx="5.5"
            fill={`url(#am-lock-${uid})`}
          />
          <path
            d="M19.2 9.8c.12-.04.24 0 .3.1l.02.03v6.7a1.48 1.48 0 1 1-.88-1.36V11.2l-3.36 1.08v4.76a1.48 1.48 0 1 1-.88-1.36V10.3c0-.16.1-.3.26-.35l4.54-1.46c.02-.01.05-.01.08-.01Z"
            fill="#FFFFFF"
          />
          <text
            x="34"
            y="15"
            fill="#FA233B"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="11"
            fontWeight="600"
          >
            Apple
          </text>
          <text
            x="34"
            y="24"
            fill="#FFFFFF"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="13.5"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            Music
          </text>
        </svg>
      );

    case "labels":
      return (
        <svg
          viewBox="0 0 155 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <circle cx="16" cy="16" r="13" fill="#F59E0B" />
          <circle cx="16" cy="16" r="5.5" fill="#0b0f19" />
          <circle cx="16" cy="16" r="2" fill="#F59E0B" />
          <text
            x="34"
            y="21.5"
            fill="#FBBF24"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="14.5"
            fontWeight="700"
            letterSpacing="0.5"
          >
            Music Labels
          </text>
        </svg>
      );

    case "visa":
      return (
        <svg
          viewBox="0 0 90 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <text
            x="2"
            y="22"
            fill="#1434CB"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="22"
            fontStyle="italic"
            fontWeight="800"
            letterSpacing="1"
          >
            VISA
          </text>
          <rect x="3" y="25" width="72" height="2" rx="0.5" fill="#F7B600" />
        </svg>
      );

    case "mastercard":
      return (
        <svg
          viewBox="0 0 155 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <circle cx="14" cy="16" r="9.5" fill="#EB001B" />
          <circle cx="22" cy="16" r="9.5" fill="#F79E1B" />
          <path
            d="M18 8.2a9.5 9.5 0 0 1 0 15.6 9.5 9.5 0 0 1 0-15.6Z"
            fill="#FF5F00"
          />
          <text
            x="36"
            y="14.5"
            fill="#FFFFFF"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="9.5"
            fontWeight="500"
            letterSpacing="0.8"
          >
            mastercard
          </text>
          <text
            x="36"
            y="24"
            fill="#F79E1B"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="8"
            fontWeight="600"
            letterSpacing="1.2"
          >
            mastercard
          </text>
        </svg>
      );

    case "stripe":
      return (
        <svg
          viewBox="0 0 105 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <rect x="2" y="6" width="20" height="20" rx="4.5" fill="#635BFF" />
          <path
            d="M12.2 12.8c-1.24 0-2.04.56-2.04 1.48 0 1.16 1.56 1.36 1.56 2.04 0 .28-.24.44-.64.44-.56 0-1.2-.24-1.72-.56l-.32 1.48c.48.24 1.2.4 1.92.4 1.32 0 2.2-.6 2.2-1.56 0-1.24-1.56-1.36-1.56-2.04 0-.24.2-.4.6-.4.44 0 .96.16 1.44.44l.32-1.44c-.44-.2-1-.32-1.76-.32Z"
            fill="#FFFFFF"
          />
          <text
            x="28"
            y="21.5"
            fill="#635BFF"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="17"
            fontWeight="600"
            letterSpacing="-0.3"
          >
            stripe
          </text>
        </svg>
      );

    case "bank-transfer":
      return (
        <svg
          viewBox="0 0 160 32"
          className={lockupClass}
          role="img"
          aria-label={label}
          fill="none"
        >
          <rect x="2" y="6" width="20" height="20" rx="10" fill="#10B981" />
          <path
            d="M12 11.5 7 14.5v1.5h10v-1.5l-5-3Zm0 2.2 5 3v1.3H7v-1.3l5-3Z"
            fill="#FFFFFF"
          />
          <rect x="8" y="18.5" width="8" height="1.5" rx="0.5" fill="#FFFFFF" />
          <text
            x="28"
            y="21.5"
            fill="#34D399"
            fontFamily="Helvetica, Arial, sans-serif"
            fontSize="14"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            Bank Transfer
          </text>
        </svg>
      );
  }
}

function BrandChip({ brand }: { brand: MarqueeBrand }) {
  return (
    <div className="group/chip shrink-0">
      <span
        className="inline-flex origin-center transition-[transform,filter] duration-300 ease-out group-hover/chip:scale-110"
        style={{
          ["--brand-shadow" as string]: brand.shadow,
        }}
      >
        <span className="inline-flex transition-[filter] duration-300 group-hover/chip:[filter:var(--brand-shadow)]">
          <BrandLockup id={brand.id} label={brand.name} />
        </span>
      </span>
    </div>
  );
}

function LogoTrack({
  brands,
  ariaHidden,
}: {
  brands: readonly MarqueeBrand[];
  ariaHidden?: boolean;
}) {
  return (
    <div
      className="flex shrink-0 items-center"
      style={{ gap: "24px", paddingRight: "24px" }}
      aria-hidden={ariaHidden || undefined}
    >
      {brands.map((brand, index) => (
        <BrandChip
          key={`${brand.id}-${index}-${ariaHidden ? "b" : "a"}`}
          brand={brand}
        />
      ))}
    </div>
  );
}

function LeftSteppedBlur() {
  return (
    <div className="pointer-events-none absolute top-0 left-0 z-20 h-full w-16 md:w-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,0) 33.33%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,0) 33.33%)",
          backdropFilter: "blur(0px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,0) 44.44%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,0) 44.44%)",
          backdropFilter: "blur(1px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,0) 55.55%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,0) 55.55%)",
          backdropFilter: "blur(2px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,0) 66.66%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,0) 66.66%)",
          backdropFilter: "blur(3px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,0) 77.77%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,0) 77.77%)",
          backdropFilter: "blur(4px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,0) 88.88%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,0) 88.88%)",
          backdropFilter: "blur(5px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,0) 100%)",
          backdropFilter: "blur(6px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,1) 100%, rgba(0,0,0,0) 111.11%)",
          WebkitMaskImage:
            "linear-gradient(270deg, rgba(0,0,0,0) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,1) 100%, rgba(0,0,0,0) 111.11%)",
          backdropFilter: "blur(7px)",
        }}
      />
    </div>
  );
}

function RightSteppedBlur() {
  return (
    <div className="pointer-events-none absolute top-0 right-0 z-20 h-full w-16 md:w-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,0) 33.33%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,0) 33.33%)",
          backdropFilter: "blur(0px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,0) 44.44%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 11.11%, rgba(0,0,0,1) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,0) 44.44%)",
          backdropFilter: "blur(1px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,0) 55.55%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 22.22%, rgba(0,0,0,1) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,0) 55.55%)",
          backdropFilter: "blur(2px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,0) 66.66%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 33.33%, rgba(0,0,0,1) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,0) 66.66%)",
          backdropFilter: "blur(3px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,0) 77.77%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 44.44%, rgba(0,0,0,1) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,0) 77.77%)",
          backdropFilter: "blur(4px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,0) 88.88%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 55.55%, rgba(0,0,0,1) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,0) 88.88%)",
          backdropFilter: "blur(5px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 66.66%, rgba(0,0,0,1) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,0) 100%)",
          backdropFilter: "blur(6px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,1) 100%, rgba(0,0,0,0) 111.11%)",
          WebkitMaskImage:
            "linear-gradient(90deg, rgba(0,0,0,0) 77.77%, rgba(0,0,0,1) 88.88%, rgba(0,0,0,1) 100%, rgba(0,0,0,0) 111.11%)",
          backdropFilter: "blur(7px)",
        }}
      />
    </div>
  );
}

export function PartnersSection() {
  return (
    <section aria-labelledby="ecosystem-marquee-title">
      <h2 id="ecosystem-marquee-title" className="sr-only">
        Powering Creators
      </h2>

      <div className="mx-auto flex max-w-[100rem] flex-col items-center gap-8 bg-transparent px-4 pt-20 pb-6 md:flex-row md:pt-24 md:pb-8 lg:px-8">
        {/* Mobile label */}
        <p className="text-center text-xs font-medium tracking-widest text-gray-500 uppercase md:hidden">
          Powering Creators
        </p>

        {/* LEFT COLUMN: Sticky Label */}
        <div className="hidden w-40 shrink-0 border-r border-white/10 pr-4 md:block md:w-48 md:pr-6">
          <p className="text-end text-xs font-medium tracking-widest text-gray-500 uppercase">
            Powering Creators
          </p>
        </div>

        {/* RIGHT COLUMN */}
        <div className="relative min-w-0 w-full flex-1 overflow-hidden py-2">
          <div className="overflow-hidden">
            <div className="animate-clip-marquee flex w-max flex-row items-center">
              <LogoTrack brands={ECOSYSTEM_BRANDS} />
              <LogoTrack brands={ECOSYSTEM_BRANDS} ariaHidden />
            </div>
          </div>

          {/* LEFT EDGE: Theme Fade + 8-Layer Blur */}
          <LeftSteppedBlur />
          {/* RIGHT EDGE: Theme Fade + 8-Layer Blur */}
          <RightSteppedBlur />
        </div>
      </div>
    </section>
  );
}
