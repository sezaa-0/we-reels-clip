"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Activity,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Fingerprint,
  Music2,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type JourneyMode = "reelers" | "artists";
type StepId = 1 | 2 | 3;

const modes: readonly { id: JourneyMode; label: string }[] = [
  { id: "reelers", label: "For Reelers" },
  { id: "artists", label: "For Artists" },
];

const copy: Record<
  JourneyMode,
  { title: string; description: string; cta: string; href: string }
> = {
  reelers: {
    title: "Three steps to your first LKR payout.",
    description:
      "No minimum follower limit required. Pick a trending song campaign, post your TikTok/Reels clips, and watch your views convert into instant LKR payouts directly to your local bank account.",
    cta: "Start Reeling",
    href: "/signup?role=reeler",
  },
  artists: {
    title: "Promote your music. We scale the views.",
    description:
      "Fully managed viral campaigns. You bring your new release audio track and budget, we match it with top Sri Lankan reelers, and our ACRCloud engine verifies real-time views with 100% anti-mute protection.",
    cta: "Launch Campaign",
    href: "/signup?role=artist",
  },
};

const songCards = [
  { title: "Sihina Ahase", rate: "LKR 15,000 / 100k", platforms: "TikTok · Reels" },
  { title: "Manaloli", rate: "LKR 20,000 / 100k", platforms: "TikTok · Reels" },
  { title: "Nisala Gira", rate: "LKR 12,500 / 100k", platforms: "TikTok · Shorts" },
  { title: "Oba Dutu Da", rate: "LKR 18,000 / 100k", platforms: "TikTok · Reels" },
] as const;

const sparkline = [22, 34, 41, 55, 68, 92, 118, 145, 168, 184];

type Feature = { icon: LucideIcon; label: string };

function ModeToggle({
  mode,
  onChange,
}: {
  mode: JourneyMode;
  onChange: (next: JourneyMode) => void;
}) {
  return (
    <div
      className="inline-flex rounded-full border border-[#1E293B] bg-[#111318]/80 p-1 backdrop-blur-xl"
      role="tablist"
      aria-label="Audience mode"
    >
      {modes.map((item) => {
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              active
                ? "bg-white text-black"
                : "bg-transparent text-[#94A3B8] hover:text-slate-300"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function Waveform({ active }: { active: boolean }) {
  const bars = [10, 18, 26, 14, 30, 16, 24, 12, 22, 28, 15, 25, 11, 20, 27];

  return (
    <div
      className="flex h-8 w-full max-w-full items-end gap-[2px] overflow-hidden"
      aria-hidden="true"
    >
      {bars.map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] shrink-0 rounded-full bg-emerald-400"
          animate={
            active
              ? { height: [h * 0.55, Math.min(32, h), h * 0.55] }
              : { height: h * 0.45 }
          }
          transition={{
            duration: 0.7 + (i % 4) * 0.08,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.04,
          }}
          style={{ height: h * 0.45 }}
        />
      ))}
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const gradId = useId();
  const max = Math.max(...values);
  const w = 320;
  const h = 96;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - (v / max) * (h - 10) - 5;
    return `${x},${y}`;
  });
  const line = points.join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" role="img">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradId})`} />
      <polyline
        points={line}
        fill="none"
        stroke="#10B981"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function useCountUp(target: number, enabled: boolean, durationMs = 2000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled, durationMs]);

  return value;
}

function FeatureGrid({
  features,
  mode,
}: {
  features: readonly Feature[];
  mode: JourneyMode;
}) {
  const accent =
    mode === "reelers"
      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
      : "border-violet-400/20 bg-violet-400/10 text-violet-400";

  return (
    <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {features.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex min-w-0 items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
        >
          <span
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl border ${accent}`}
          >
            <Icon className="size-4" strokeWidth={2.2} />
          </span>
          <span className="min-w-0 pt-1.5 text-sm leading-snug text-slate-400">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}

function StepShell({
  stepId,
  number,
  title,
  description,
  active,
  mode,
  children,
  features,
  cardRef,
}: {
  stepId: StepId;
  number: string;
  title: string;
  description: string;
  active: boolean;
  mode: JourneyMode;
  children: ReactNode;
  features: readonly Feature[];
  cardRef: RefObject<HTMLDivElement | null>;
}) {
  const beamClass =
    mode === "reelers"
      ? "step-border-beam step-border-beam--reeler"
      : "step-border-beam step-border-beam--artist";

  return (
    <motion.div
      ref={cardRef}
      data-step={stepId}
      initial={{ opacity: 0.45, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.45 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative min-w-0 overflow-hidden rounded-3xl p-[1.5px]"
    >
      {active ? (
        <span
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
          aria-hidden="true"
        >
          <span className={beamClass} />
        </span>
      ) : null}

      <div
        className={`relative z-10 overflow-hidden rounded-3xl border bg-[#0D1017]/90 p-8 shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-300 ${
          active
            ? "border-white/20"
            : "border-white/10 group-hover:border-white/20"
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-base font-bold text-white shadow-inner transition-all group-hover:scale-105">
            {number}
          </span>
          <h3 className="text-xl font-semibold tracking-tight text-white">
            {title}
          </h3>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-slate-400">
          {description}
        </p>
        <div className="mt-6 w-full min-w-0 overflow-hidden">{children}</div>
        <FeatureGrid features={features} mode={mode} />
      </div>
    </motion.div>
  );
}

function ReelerStepOne({ active }: { active: boolean }) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      {songCards.map((song, index) => {
        const on = selected === index;
        return (
          <button
            key={song.title}
            type="button"
            onClick={() => setSelected(index)}
            className={`min-w-0 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
              on
                ? "border-[#10B981]/55 bg-[#0B0D12] shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                : "border-[#1E293B] bg-black/30 hover:border-slate-600"
            }`}
          >
            <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
              <p className="flex min-w-0 items-center gap-2 truncate text-sm font-semibold text-white">
                <Music2 className="size-3.5 shrink-0 text-emerald-400" />
                <span className="truncate">{song.title}</span>
              </p>
              {on ? (
                <span className="shrink-0 rounded-full bg-[#10B981] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black">
                  Live
                </span>
              ) : null}
            </div>
            <Waveform active={on && active} />
            <p className="mt-3 truncate text-xs font-medium text-white">
              {song.rate}
            </p>
            <p className="mt-1 truncate text-[10px] text-slate-400">
              {song.platforms}
            </p>
          </button>
        );
      })}
    </div>
  );
}

function ReelerStepTwo({ active }: { active: boolean }) {
  const views = useCountUp(184_200, active);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#1E293B] bg-black/35 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Live View Counter
          </p>
          <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
            {views.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">Verified Views</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.3)]">
          <Fingerprint className="size-3.5" />
          ACRCloud 100% Match
        </span>
      </div>
      <Sparkline values={sparkline} />
    </div>
  );
}

function ReelerStepThree() {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#1E293B] bg-black/35 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Direct Settlement
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black shadow-[0_0_15px_rgba(16,185,129,0.45)]">
          <CheckCircle2 className="size-3.5" />
          Completed
        </span>
      </div>
      <p className="font-mono text-3xl font-semibold text-white">LKR 37,500.00</p>
      <p className="mt-1 text-sm text-slate-300">Transferred</p>
      <ul className="mt-5 space-y-2">
        {[
          "Sampath Bank · ****4821",
          "Bank of Ceylon · Direct Pay",
          "Commercial Bank · Ready",
        ].map((row) => (
          <li
            key={row}
            className="flex min-w-0 items-center justify-between gap-2 overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-3 py-2.5"
          >
            <span className="flex min-w-0 items-center gap-2 truncate text-xs text-white">
              <Building2 className="size-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">{row}</span>
            </span>
            <Banknote className="size-3.5 shrink-0 text-slate-500" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ArtistStepOne() {
  const [budget, setBudget] = useState(150_000);
  const estimated = Math.round((budget / 15_000) * 100_000);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#1E293B] bg-black/35 p-5">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-400">Campaign Budget</span>
        <span className="font-mono font-semibold text-white">
          LKR {budget.toLocaleString()}
        </span>
      </div>
      <input
        type="range"
        min={50_000}
        max={500_000}
        step={5_000}
        value={budget}
        onChange={(event) => setBudget(Number(event.target.value))}
        className="reeler-slider w-full accent-[#10B981]"
        aria-label="Campaign budget"
      />
      <div className="mt-4 grid grid-cols-3 gap-2">
        {["TikTok", "Reels", "Shorts"].map((platform) => (
          <span
            key={platform}
            className="rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-2 py-1.5 text-center text-[11px] font-medium text-emerald-400"
          >
            {platform}
          </span>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-3 py-3">
        <p className="text-[10px] uppercase tracking-wider text-slate-400">
          Estimated Verified Views
        </p>
        <p className="mt-1 font-mono text-2xl font-semibold text-white">
          {estimated.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function ArtistStepTwo({ active }: { active: boolean }) {
  const bars = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#1E293B] bg-black/35 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white">Live fingerprint spectrum</p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
          <Shield className="size-3.5" />
          Anti-Mute On
        </span>
      </div>
      <div className="flex h-24 w-full items-end justify-between gap-[3px] overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-3 py-3">
        {bars.map((i) => (
          <motion.span
            key={i}
            className="w-full max-w-[6px] min-w-0 shrink rounded-sm bg-gradient-to-t from-[#6366F1] to-[#10B981]"
            animate={
              active
                ? {
                    height: [
                      `${20 + ((i * 17) % 50)}%`,
                      `${40 + ((i * 29) % 55)}%`,
                      `${15 + ((i * 13) % 45)}%`,
                    ],
                  }
                : { height: "30%" }
            }
            transition={{
              duration: 0.55 + (i % 5) * 0.05,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.02,
            }}
          />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-3 py-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">
            Match
          </p>
          <p className="mt-1 font-mono text-xl font-semibold text-emerald-400">
            100%
          </p>
        </div>
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-3 py-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">
            Fake Views
          </p>
          <p className="mt-1 font-mono text-xl font-semibold text-white">0%</p>
        </div>
      </div>
    </div>
  );
}

function ArtistStepThree() {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#1E293B] bg-black/35 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Campaign ROI
        </p>
        <span className="rounded-full bg-[#10B981] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black">
          Complete
        </span>
      </div>
      <Sparkline values={[12, 28, 45, 70, 105, 145, 190, 240, 295, 340]} />
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Spent", value: "LKR 135k" },
          { label: "Views", value: "340k" },
          { label: "ROI", value: "4.2x" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#1E293B] bg-[#0B0D12]/70 px-2.5 py-3 text-center"
          >
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function useActiveStep(
  refs: readonly RefObject<HTMLElement | null>[],
): StepId {
  const inView1 = useInView(refs[0], { amount: 0.45 });
  const inView2 = useInView(refs[1], { amount: 0.45 });
  const inView3 = useInView(refs[2], { amount: 0.45 });

  if (inView3) return 3;
  if (inView2) return 2;
  if (inView1) return 1;
  return 1;
}

export function HowItWorksSection() {
  const [mode, setMode] = useState<JourneyMode>("reelers");
  const reduceMotion = useReducedMotion();
  const content = copy[mode];

  const trackRef = useRef<HTMLDivElement>(null);
  const step1Ref = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const step3Ref = useRef<HTMLDivElement>(null);
  const activeStep = useActiveStep([step1Ref, step2Ref, step3Ref]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });
  const progressWidth = useTransform(progress, [0, 1], ["8%", "100%"]);

  const reelerFeatures: Record<StepId, readonly Feature[]> = {
    1: [
      { icon: ShieldCheck, label: "Copyright Cleared Audio" },
      { icon: Zap, label: "Instant Campaign Rate Lock" },
      { icon: TrendingUp, label: "Guaranteed LKR Payout Rate" },
    ],
    2: [
      { icon: Cpu, label: "ACRCloud Audio Fingerprinting" },
      { icon: Shield, label: "100% Anti-Mute Protection" },
      { icon: Activity, label: "Real-Time View Analytics" },
    ],
    3: [
      { icon: Building2, label: "Direct Sri Lankan Bank Settlement" },
      { icon: Clock, label: "24-Hour Express Processing" },
      { icon: FileText, label: "Automated Tax & Earnings Invoice" },
    ],
  };

  const artistFeatures: Record<StepId, readonly Feature[]> = {
    1: [
      { icon: SlidersHorizontal, label: "Targeted Genre Reach" },
      { icon: Banknote, label: "Fully Managed Budget Controls" },
      { icon: TrendingUp, label: "Predictive View Goal Estimator" },
    ],
    2: [
      { icon: Cpu, label: "100% Anti-Bot Fraud Detection" },
      { icon: Fingerprint, label: "Instant ACRCloud Fingerprint Sync" },
      { icon: ShieldCheck, label: "Anti-Mute Audio Protection" },
    ],
    3: [
      { icon: Activity, label: "Full View Count Transparency" },
      { icon: FileText, label: "Detailed Audience Engagement Report" },
      { icon: TrendingUp, label: "Spend vs Views ROI Dashboard" },
    ],
  };

  const features = mode === "reelers" ? reelerFeatures : artistFeatures;

  return (
    <section
      id="how-it-works"
      className="relative bg-transparent"
      aria-labelledby="how-it-works-title"
    >
      <div ref={trackRef} className="relative min-h-[180vh]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-24">
          <div className="relative grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-16">
            {/* Left column — pinned while right steps scroll */}
            <div className="sticky top-28 z-20 h-fit space-y-6 self-start lg:col-span-5">
              <ModeToggle
                mode={mode}
                onChange={(next) => {
                  setMode(next);
                  window.scrollTo({
                    top: trackRef.current?.offsetTop ?? 0,
                    behavior: reduceMotion ? "auto" : "smooth",
                  });
                }}
              />

              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  HOW IT WORKS
                </p>
                <h2
                  id="how-it-works-title"
                  className="text-3xl font-semibold tracking-tight text-white sm:text-4xl"
                >
                  {content.title}
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                  {content.description}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {([1, 2, 3] as const).map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        activeStep >= step ? "bg-[#10B981]" : "bg-[#1E293B]"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                {!reduceMotion ? (
                  <motion.div
                    className="h-px origin-left bg-[#10B981]/60"
                    style={{ width: progressWidth }}
                    aria-hidden="true"
                  />
                ) : null}
                <p className="font-mono text-[11px] tracking-wider text-emerald-400">
                  STEP 0{activeStep} / 03
                </p>
              </div>

              <Link
                href={content.href}
                className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-200 hover:scale-[1.02]"
              >
                {content.cta}
              </Link>
            </div>

            {/* Right column — stacked step cards */}
            <div
              className="space-y-16 pt-2 pb-20 lg:col-span-7 lg:space-y-28"
              role="tabpanel"
              aria-label={mode === "reelers" ? "For Reelers" : "For Artists"}
            >
              {mode === "reelers" ? (
                <>
                  <StepShell
                    stepId={1}
                    number="01"
                    title="Pick a Song"
                    description="Lock a live campaign rate and cleared sound."
                    active={activeStep === 1}
                    mode={mode}
                    features={features[1]}
                    cardRef={step1Ref}
                  >
                    <ReelerStepOne active={activeStep === 1} />
                  </StepShell>
                  <StepShell
                    stepId={2}
                    number="02"
                    title="Post & Track Views"
                    description="ACRCloud verifies every view in real time."
                    active={activeStep === 2}
                    mode={mode}
                    features={features[2]}
                    cardRef={step2Ref}
                  >
                    <ReelerStepTwo active={activeStep === 2} />
                  </StepShell>
                  <StepShell
                    stepId={3}
                    number="03"
                    title="Instant LKR Payout"
                    description="Settle to Sampath, BOC, or Commercial."
                    active={activeStep === 3}
                    mode={mode}
                    features={features[3]}
                    cardRef={step3Ref}
                  >
                    <ReelerStepThree />
                  </StepShell>
                </>
              ) : (
                <>
                  <StepShell
                    stepId={1}
                    number="01"
                    title="Campaign Configuration"
                    description="Set budget, platforms, and verified view goals."
                    active={activeStep === 1}
                    mode={mode}
                    features={features[1]}
                    cardRef={step1Ref}
                  >
                    <ArtistStepOne />
                  </StepShell>
                  <StepShell
                    stepId={2}
                    number="02"
                    title="ACRCloud Fingerprinting"
                    description="Anti-fraud audio matching on every clip."
                    active={activeStep === 2}
                    mode={mode}
                    features={features[2]}
                    cardRef={step2Ref}
                  >
                    <ArtistStepTwo active={activeStep === 2} />
                  </StepShell>
                  <StepShell
                    stepId={3}
                    number="03"
                    title="Campaign ROI Analytics"
                    description="Track spend versus verified views in real time."
                    active={activeStep === 3}
                    mode={mode}
                    features={features[3]}
                    cardRef={step3Ref}
                  >
                    <ArtistStepThree />
                  </StepShell>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
