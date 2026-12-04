"use client";

import { ExternalLink, LoaderCircle } from "lucide-react";

import type { ReelPreviewMeta } from "@/lib/social/reel-preview";
import { formatReelHandle } from "@/lib/social/reel-preview";

const labelClass =
  "text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase";

type ReelLinkPreviewCardProps = {
  preview: ReelPreviewMeta | null;
  loading: boolean;
  error: string | null;
  captionHint: string;
};

export function ReelLinkPreviewCard({
  preview,
  loading,
  error,
  captionHint,
}: ReelLinkPreviewCardProps) {
  if (!loading && !preview && !error) return null;

  return (
    <div className="space-y-3">
      <span className="inline-flex items-center rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-3 py-1 text-[11px] text-[#C7D2FE]">
        {captionHint}
      </span>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-400">
          <LoaderCircle className="size-3.5 animate-spin" strokeWidth={1.75} />
          Fetching live preview…
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-amber-200/90">{error}</p>
      ) : null}

      {preview ? (
        <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#08090D]/60">
          <div className="grid gap-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="relative aspect-[9/16] max-h-56 bg-black/40 sm:max-h-none">
              {preview.thumbnailUrl ? (
                <img
                  src={preview.thumbnailUrl}
                  alt={preview.title ?? "Reel cover"}
                  className="absolute inset-0 size-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : preview.embedUrl ? (
                <iframe
                  src={preview.embedUrl}
                  title="Reel embed preview"
                  className="absolute inset-0 size-full border-0"
                  sandbox="allow-scripts allow-same-origin allow-popups"
                  loading="lazy"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-xs text-slate-500">
                  Preview unavailable
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between gap-3 p-4">
              <div>
                <p className={labelClass}>Live link preview</p>
                <p className="mt-2 text-sm font-medium text-white">
                  {preview.authorName ??
                    formatReelHandle(preview.platform, preview.handle) ??
                    "Creator account"}
                </p>
                {preview.handle ? (
                  <p className="mt-1 text-xs text-slate-400">
                    {formatReelHandle(preview.platform, preview.handle)}
                    {preview.videoId ? ` · ID ${preview.videoId}` : ""}
                  </p>
                ) : null}
                {preview.title ? (
                  <p className="mt-2 text-xs leading-5 text-slate-400 line-clamp-3">
                    {preview.title}
                  </p>
                ) : null}
              </div>

              <a
                href={preview.canonicalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#A5B4FC] hover:underline"
              >
                Open original link
                <ExternalLink className="size-3" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </article>
      ) : null}
    </div>
  );
}
