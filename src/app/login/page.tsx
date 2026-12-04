"use client";

import { ensureProfile } from "@/lib/auth";
import { dashboardPathForRole, resolveRoleFromUser } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";

function loginErrorMessage(error: unknown): string {
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string" && message.trim()) return message.trim();
  }
  return "Unable to sign in. Please try again.";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next")?.trim() || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const authError = searchParams.get("error")?.trim();
    if (authError) setError(authError);
  }, [searchParams]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = createClient();

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.message || "Unable to sign in. Please try again.",
        );
        setSubmitting(false);
        return;
      }

      const user = data.user;
      if (!user) {
        setError("Unable to sign in. Please try again.");
        setSubmitting(false);
        return;
      }

      await ensureProfile();

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      const role = resolveRoleFromUser(user, profile?.role);
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : null;

      router.replace(safeNext || dashboardPathForRole(role));
    } catch (err) {
      setError(loginErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0E111B]/70 p-7 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.2),_transparent_55%)]"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase">
              WE REELS
            </p>
            <h1 className="mt-2 text-2xl font-medium tracking-tight text-white">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Sign in to your creator or artist studio.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/15 px-3 py-1.5 text-[11px] text-[#C7D2FE]">
            <ShieldCheck className="size-3.5" strokeWidth={1.75} />
            Secure login
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-2 block text-xs text-slate-400">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              required
              className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#6366F1]/45"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-xs text-slate-400"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              minLength={6}
              className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#6366F1]/45"
            />
          </div>

          <AnimatePresence>
            {error ? (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm leading-5 text-rose-100"
              >
                {error}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6366F1] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#7375F5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Signing in…" : "Sign in"}
            {!submitting ? (
              <ArrowRight className="size-4" strokeWidth={1.75} />
            ) : null}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          New here?{" "}
          <Link
            href="/signup?role=creator"
            className="text-[#A5B4FC] hover:underline"
          >
            Start Reeling
          </Link>
          {" · "}
          <Link
            href="/signup?role=artist"
            className="text-[#A5B4FC] hover:underline"
          >
            Launch Campaign
          </Link>
        </p>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08090D] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.22), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(16,185,129,0.08), transparent 45%)",
        }}
      />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-8">
        <Link href="/" className="text-sm font-medium tracking-[0.18em]">
          WE REELS
        </Link>
        <Link
          href="/"
          className="text-xs text-slate-400 transition hover:text-white"
        >
          Cancel
        </Link>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-6 pb-16 pt-4 md:px-8">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0E111B]/50 px-6 py-10 text-center text-sm text-slate-400 backdrop-blur-xl">
              Loading login…
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
