"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const inAppBrowserPattern =
  /Instagram|FBAN|FBAV|TikTok|BytedanceWebview|musical_ly/i;

const subscribe = () => () => {};

export function InAppBrowserNotice() {
  const [isDismissed, setIsDismissed] = useState(false);
  const isInAppBrowser = useSyncExternalStore(
    subscribe,
    () => inAppBrowserPattern.test(window.navigator.userAgent),
    () => false,
  );
  const isVisible = isInAppBrowser && !isDismissed;

  function openExternally() {
    window.open(window.location.href, "_blank", "noopener,noreferrer");
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-3 top-3 z-[70] mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-[#293244] bg-[#111318]/95 p-3 shadow-2xl backdrop-blur-xl sm:px-4"
          aria-label="In-app browser notice"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#6366F1]/15 text-[#8B8DF8]">
            <ExternalLink
              className="size-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </span>
          <p className="min-w-0 flex-1 text-xs leading-5 text-slate-300">
            For uploads and secure payouts, open WE REELS in Chrome or Safari.
          </p>
          <button
            type="button"
            onClick={openExternally}
            className="shrink-0 rounded-lg bg-[#6366F1] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#7375F5]"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="shrink-0 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Dismiss browser notice"
          >
            <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
