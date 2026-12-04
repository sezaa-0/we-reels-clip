import { CheckCircle2, Eye } from "lucide-react";

type MusicPage = {
  handle: string;
  name: string;
  platform: "Facebook" | "TikTok";
  href: string;
  views: string;
  earnings: string;
  image: string;
};

/** Music reel cut/upload pages supplied by the user. */
const rowOne: readonly MusicPage[] = [
  {
    handle: "@diary.of.shahiru",
    name: "Diary of Shahiru",
    platform: "TikTok",
    href: "https://www.tiktok.com/@diary.of.shahiru",
    views: "2.4M",
    earnings: "78,200",
    image: "/creators/diary-of-shahiru.jpg",
  },
  {
    handle: "@newfeltitmine",
    name: "Felt It",
    platform: "Facebook",
    href: "https://web.facebook.com/newfeltitmine",
    views: "3.1M",
    earnings: "94,500",
    image: "/creators/felt-it.jpg",
  },
  {
    handle: "@volume_page",
    name: "Volume",
    platform: "TikTok",
    href: "https://www.tiktok.com/@volume_page",
    views: "1.9M",
    earnings: "61,400",
    image: "/creators/volume-page.jpg",
  },
  {
    handle: "@brownmusic",
    name: "Brown Music",
    platform: "TikTok",
    href: "https://www.tiktok.com/@brownmusic",
    views: "2.7M",
    earnings: "82,900",
    image: "/creators/brownmusic.jpg",
  },
  {
    handle: "@beliverLK",
    name: "Beliver",
    platform: "Facebook",
    href: "https://web.facebook.com/beliverLK",
    views: "2.2M",
    earnings: "71,800",
    image: "/creators/beliver.jpg",
  },
];

const rowTwo: readonly MusicPage[] = [
  {
    handle: "@pre_mee_",
    name: "Premee",
    platform: "TikTok",
    href: "https://www.tiktok.com/@pre_mee_",
    views: "1.6M",
    earnings: "54,200",
    image: "/creators/pre-mee.jpg",
  },
  {
    handle: "@saveen.visuals",
    name: "Saveen Visuals",
    platform: "TikTok",
    href: "https://www.tiktok.com/@saveen.visuals",
    views: "1.3M",
    earnings: "46,700",
    image: "/creators/saveen-visuals.jpg",
  },
  {
    handle: "@vocals__only",
    name: "Vocals Only",
    platform: "TikTok",
    href: "https://www.tiktok.com/@vocals__only",
    views: "2.0M",
    earnings: "68,100",
    image: "/creators/vocals-only.jpg",
  },
  {
    handle: "@lifemusick_",
    name: "Life Musick",
    platform: "TikTok",
    href: "https://www.tiktok.com/@lifemusick_",
    views: "1.8M",
    earnings: "59,300",
    image: "/creators/lifemusick.jpg",
  },
];

const rowThree: readonly MusicPage[] = [
  {
    handle: "@shenx_999",
    name: "Shen.X",
    platform: "TikTok",
    href: "https://www.tiktok.com/@shenx_999",
    views: "1.5M",
    earnings: "51,600",
    image: "/creators/shenx-999.jpg",
  },
  {
    handle: "@elonvibez",
    name: "Elon Vibez",
    platform: "TikTok",
    href: "https://www.tiktok.com/@elonvibez",
    views: "2.3M",
    earnings: "74,900",
    image: "/creators/elonvibez.jpg",
  },
  {
    handle: "@beats_page",
    name: "Beats Page",
    platform: "TikTok",
    href: "https://www.tiktok.com/@beats_page",
    views: "3.4M",
    earnings: "102,400",
    image: "/creators/beats-page.jpg",
  },
  {
    handle: "@rw__lyrics",
    name: "RW Lyrics",
    platform: "TikTok",
    href: "https://www.tiktok.com/@rw__lyrics",
    views: "1.1M",
    earnings: "38,500",
    image: "/creators/rw-lyrics.jpg",
  },
];

function CreatorCard({ page }: { page: MusicPage }) {
  return (
    <a
      href={page.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/card block w-[17.5rem] shrink-0 rounded-2xl border border-[#1E293B] bg-[#111318] p-4 transition-all duration-300 hover:scale-[1.03] hover:border-[#6366F1]/40 hover:shadow-[0_0_32px_rgba(99,102,241,0.14)]"
    >
      <article className="flex items-center gap-3">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-slate-800 ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page.image}
            alt={`${page.name} profile`}
            width={44}
            height={44}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-300 group-hover/card:scale-105"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-medium text-white">
              {page.name}
            </h3>
            <CheckCircle2
              className="size-3.5 shrink-0 text-[#6366F1]"
              strokeWidth={1.5}
              aria-label="Verified"
            />
          </div>
          <p className="truncate text-[11px] text-slate-500">
            {page.handle}
            <span className="mx-1 text-slate-700">·</span>
            {page.platform}
          </p>
          <div className="mt-1.5 flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Eye className="size-3" strokeWidth={1.5} aria-hidden="true" />
              {page.views}
            </span>
            <span className="font-medium text-[#10B981]">
              LKR {page.earnings}
            </span>
          </div>
        </div>
      </article>
    </a>
  );
}

function StreamRow({
  pages,
  direction,
  duration,
}: {
  pages: readonly MusicPage[];
  direction: "ltr" | "rtl";
  duration: 48 | 52 | 56;
}) {
  const animationClass =
    direction === "ltr"
      ? duration === 48
        ? "animate-[stream-ltr_48s_linear_infinite]"
        : "animate-[stream-ltr_56s_linear_infinite]"
      : "animate-[stream-rtl_52s_linear_infinite]";

  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className={`flex w-max gap-4 ${animationClass} hover:[animation-play-state:paused] motion-reduce:animate-none`}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 gap-4"
            aria-hidden={copy === 1}
          >
            {pages.map((page) => (
              <CreatorCard key={`${copy}-${page.handle}`} page={page} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CreatorStream() {
  return (
    <section
      id="creators"
      className="overflow-hidden px-5 py-20 sm:px-8 md:py-24"
      aria-labelledby="creator-stream-title"
    >
      <div className="mx-auto mb-10 max-w-5xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6366F1]">
          Creator network
        </p>
        <h2
          id="creator-stream-title"
          className="mt-3 text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl"
        >
          Music pages cutting reels every day.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-slate-400">
          Real TikTok &amp; Facebook music pages that cut, upload, and push
          tracks across Sri Lanka.
        </p>
      </div>

      <div className="space-y-4">
        <StreamRow pages={rowOne} direction="ltr" duration={48} />
        <StreamRow pages={rowTwo} direction="rtl" duration={52} />
        <StreamRow pages={rowThree} direction="ltr" duration={56} />
      </div>
    </section>
  );
}
