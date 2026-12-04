"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type ConnectionStatus = "checking" | "connected" | "error";

const statusContent = {
  checking: {
    label: "Checking connection",
    detail: "Contacting Supabase…",
  },
  connected: {
    label: "Supabase connected",
    detail: "Database access is responding normally.",
  },
  error: {
    label: "Connection failed",
    detail: "Check your Supabase URL, key, and browser console.",
  },
} satisfies Record<
  ConnectionStatus,
  { label: string; detail: string }
>;

export function SupabaseHealthCheck() {
  const [status, setStatus] = useState<ConnectionStatus>("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkConnection() {
      setStatus("checking");

      try {
        const { error } = await createClient()
          .from("profiles")
          .select("id")
          .limit(1)
          .abortSignal(controller.signal);

        if (!controller.signal.aborted) {
          setStatus(error ? "error" : "connected");

          if (error) {
            console.error("Supabase health check failed:", error.message);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatus("error");
          console.error("Supabase health check failed:", error);
        }
      }
    }

    void checkConnection();

    return () => controller.abort();
  }, [attempt]);

  const content = statusContent[status];

  return (
    <div
      className="flex items-center gap-3 rounded-xl border-hairline bg-surface/70 px-4 py-3"
      role="status"
      aria-live="polite"
    >
      {status === "checking" && (
        <LoaderCircle
          className="size-4 shrink-0 animate-spin text-accent-primary"
          aria-hidden="true"
        />
      )}
      {status === "connected" && (
        <CheckCircle2
          className="size-4 shrink-0 text-accent-success"
          aria-hidden="true"
        />
      )}
      {status === "error" && (
        <CircleAlert
          className="size-4 shrink-0 text-rose-400"
          aria-hidden="true"
        />
      )}

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{content.label}</p>
        <p className="truncate text-xs text-muted-foreground">
          {content.detail}
        </p>
      </div>

      {status === "error" && (
        <button
          type="button"
          onClick={() => setAttempt((current) => current + 1)}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          aria-label="Retry Supabase connection"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
