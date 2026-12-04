"use client";

import {
  DocHero,
  DocShell,
} from "@/components/pages/doc-shared";
import { Reveal, fadeUp, stagger } from "@/components/pages/explainer-shared";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  CreditCard,
  HelpCircle,
  Mail,
  Search,
  Send,
  UserRound,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";

const quickLinks = [
  {
    title: "Account Issues",
    description: "Login, email verification, role, and profile help.",
    href: "#faq",
    icon: UserRound,
  },
  {
    title: "Payment Queries",
    description: "Withdrawals, bank details, and wallet balances.",
    href: "#faq",
    icon: CreditCard,
  },
  {
    title: "Campaign Help",
    description: "Submissions, verification, and artist launches.",
    href: "#faq",
    icon: Video,
  },
] as const;

const faqs = [
  {
    category: "Account Issues",
    q: "I signed up but cannot access my dashboard.",
    a: "Confirm your email via the link we sent, then sign in at /login. Artists are routed to Artist Studio and creators to the Creator Dashboard. If your role looks wrong, contact support with the email you used.",
  },
  {
    category: "Account Issues",
    q: "How do I verify my TikTok or Instagram page?",
    a: "In the Creator Dashboard, add your page, place the bio verification code, upload proof if requested, and wait for approval. Only verified pages can submit earning clips.",
  },
  {
    category: "Payment Queries",
    q: "When will my withdrawal arrive?",
    a: "After you hit the Rs. 1,000 minimum and request a payout, approved transfers typically reach Sri Lankan banks within 1–3 business days.",
  },
  {
    category: "Payment Queries",
    q: "My wallet balance is not updating.",
    a: "Earnings update as views are verified. Pending or rejected clips do not pay. Ensure your post is public and uses the campaign audio, then allow time for the next sync.",
  },
  {
    category: "Campaign Help",
    q: "Why was my clip rejected?",
    a: "Common reasons: wrong or muted audio, missing hashtags/mentions, private link, or content guideline violations. Check the rejection note in My Submissions and resubmit a compliant public post.",
  },
  {
    category: "Campaign Help",
    q: "My artist campaign is stuck on payment review.",
    a: "Upload a clear bank slip with the correct reference. Our team activates campaigns after payment verification. Email support@wereels.lk with your campaign title if it has been more than one business day.",
  },
] as const;

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-medium text-white sm:text-[15px]">
          {question}
        </span>
        <ChevronDown
          className={[
            "size-4 shrink-0 text-slate-500 transition",
            open ? "rotate-180" : "",
          ].join(" ")}
          strokeWidth={1.75}
        />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="border-t border-white/[0.06] px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-400">
              {answer}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function SupportView() {
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (item) =>
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [query]);

  function handleContact(event: FormEvent) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <DocShell>
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 35% at 50% -5%, rgba(16,185,129,0.1), transparent), radial-gradient(ellipse 40% 25% at 80% 10%, rgba(99,102,241,0.12), transparent)",
          }}
        />

        <DocHero
          eyebrow="Support"
          title="How can we help?"
          description="Search common answers, jump to a topic, or send a message to the WE REELS team in Sri Lanka."
        />

        <main className="relative mx-auto max-w-4xl space-y-12 px-6 pb-28 sm:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="mx-auto max-w-2xl"
          >
            <motion.label
              variants={fadeUp}
              className="relative flex items-center rounded-2xl border border-white/10 bg-white/[0.04] px-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
            >
              <Search className="size-4 text-slate-500" strokeWidth={1.75} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search help articles and FAQs…"
                className="w-full bg-transparent px-3 py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </motion.label>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-3">
            {quickLinks.map((link, index) => {
              const Icon = link.icon;
              return (
                <Reveal key={link.title} delay={index * 0.05}>
                  <a
                    href={link.href}
                    className="block h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 transition hover:border-white/15 hover:bg-white/[0.05]"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#A5B4FC]">
                      <Icon className="size-5" strokeWidth={1.6} />
                    </span>
                    <h2 className="mt-5 text-base font-semibold text-white">
                      {link.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {link.description}
                    </p>
                  </a>
                </Reveal>
              );
            })}
          </div>

          <section id="faq" className="scroll-mt-28 space-y-4">
            <Reveal>
              <div className="flex items-center gap-2">
                <HelpCircle className="size-4 text-slate-500" strokeWidth={1.75} />
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  Frequently asked questions
                </h2>
              </div>
            </Reveal>
            <div className="space-y-3">
              {filteredFaqs.length === 0 ? (
                <p className="rounded-2xl border border-white/[0.08] px-5 py-8 text-center text-sm text-slate-400">
                  No matches. Try another search or use the contact form below.
                </p>
              ) : (
                filteredFaqs.map((faq, index) => (
                  <Reveal key={faq.q} delay={index * 0.03}>
                    <FaqItem
                      question={faq.q}
                      answer={faq.a}
                      open={openFaq === index}
                      onToggle={() =>
                        setOpenFaq((current) =>
                          current === index ? null : index,
                        )
                      }
                    />
                  </Reveal>
                ))
              )}
            </div>
          </section>

          <Reveal>
            <section className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-emerald-300">
                  <Mail className="size-5" strokeWidth={1.6} />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Contact support
                  </h2>
                  <p className="text-sm text-slate-400">
                    We usually reply within one business day.
                  </p>
                </div>
              </div>

              {sent ? (
                <p className="mt-8 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-100">
                  Thanks — your message is ready to send. Email us at{" "}
                  <a
                    href="mailto:support@wereels.lk"
                    className="font-medium underline underline-offset-2"
                  >
                    support@wereels.lk
                  </a>{" "}
                  with the details below, or message us on WhatsApp from your
                  dashboard alerts.
                </p>
              ) : (
                <form onSubmit={handleContact} className="mt-8 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="support-name"
                        className="mb-2 block text-xs text-slate-400"
                      >
                        Name
                      </label>
                      <input
                        id="support-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3 text-sm text-white outline-none focus:border-[#6366F1]/45"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="support-email"
                        className="mb-2 block text-xs text-slate-400"
                      >
                        Email
                      </label>
                      <input
                        id="support-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3 text-sm text-white outline-none focus:border-[#6366F1]/45"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="support-message"
                      className="mb-2 block text-xs text-slate-400"
                    >
                      How can we help?
                    </label>
                    <textarea
                      id="support-message"
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-[#08090D]/70 px-4 py-3 text-sm text-white outline-none focus:border-[#6366F1]/45"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-slate-200"
                  >
                    Send message
                    <Send className="size-4" strokeWidth={1.75} />
                  </button>
                </form>
              )}

              <p className="mt-6 text-xs text-slate-500">
                Prefer guides first? Read the{" "}
                <Link href="/creator-guide" className="text-[#A5B4FC] hover:underline">
                  Creator Guide
                </Link>{" "}
                or{" "}
                <Link href="/artist-guide" className="text-[#A5B4FC] hover:underline">
                  Artist Guide
                </Link>
                .
              </p>
            </section>
          </Reveal>
        </main>
      </div>
    </DocShell>
  );
}
