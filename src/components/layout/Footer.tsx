import Link from "next/link";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Live Campaigns", href: "/campaigns" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Payout Rates", href: "/payout-rates" },
      { label: "For Artists", href: "/for-artists" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Creator Guide", href: "/creator-guide" },
      { label: "Artist Guide", href: "/artist-guide" },
      { label: "Support", href: "/support" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookie-policy" },
    ],
  },
] as const;

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 8.5a4 4 0 0 1 4-4h11a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-7z" />
      <path d="m10 9.5 5 2.5-5 2.5v-5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 11v8M8 8v.01M12 19v-5.5a2.5 2.5 0 0 1 5 0V19M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
    </svg>
  );
}

const socials = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    Icon: InstagramIcon,
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    Icon: YoutubeIcon,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    Icon: LinkedInIcon,
  },
] as const;

export function Footer() {
  return (
    <footer
      id="payouts"
      className="border-t border-white/10 bg-[#0B0D12]/90 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="max-w-sm shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="WE REELS home"
            >
              <span className="text-sm font-semibold tracking-[0.18em] text-white">
                WE{" "}
                <span className="bg-gradient-to-r from-white to-[#A5B4FC] bg-clip-text text-transparent">
                  REELS
                </span>
              </span>
              <span
                className="size-1.5 rounded-full bg-[#6366F1]"
                aria-hidden="true"
              />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Sri Lanka&apos;s First Audio-Centric Creator Campaign Platform
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-semibold tracking-[0.14em] text-slate-300 uppercase">
                  {column.title}
                </p>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-xs text-slate-500 md:flex-row">
          <div className="text-center md:text-left">
            <p>© 2026 WE REELS. All rights reserved.</p>
            <p className="mt-1 text-xs text-neutral-500 transition-colors hover:text-emerald-400">
              Dev by SEZAA
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
            <div className="flex items-center gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-white/20 hover:text-white"
                >
                  <Icon className="size-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
