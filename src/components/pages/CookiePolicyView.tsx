"use client";

import { LegalDocShell, LegalSection } from "@/components/pages/doc-shared";

const toc = [
  { id: "essential", label: "Essential cookies" },
  { id: "analytics", label: "Analytical cookies" },
  { id: "manage", label: "Managing cookies" },
] as const;

export function CookiePolicyView() {
  return (
    <LegalDocShell
      title="Cookie Policy"
      description="A plain-language explanation of how WE REELS uses cookies and similar technologies to keep you signed in and improve the product."
      updatedAt="27 July 2026"
      toc={toc}
    >
      <LegalSection
        id="essential"
        title="Essential Cookies"
        summary="These cookies keep you logged in and secure. Without them, dashboards and checkout-style campaign flows cannot work reliably."
      >
        <p>
          Essential cookies store authentication sessions so you do not have to
          sign in on every page load. They also support CSRF protection, basic
          security controls, and remembering critical preferences such as your
          active creator page where applicable.
        </p>
        <p>
          These cookies are necessary for the service you request. Disabling them
          in your browser will typically sign you out and may break forms on
          signup, login, and campaign submission pages.
        </p>
      </LegalSection>

      <LegalSection
        id="analytics"
        title="Analytical Cookies"
        summary="Optional analytics help us see which pages are confusing or slow — so we can fix them. They are not used to sell your identity."
      >
        <p>
          We may use privacy-conscious analytics to understand aggregate traffic
          (for example which guides are read most, or where signup fails). Where
          possible we minimise personal identifiers and prefer aggregated
          reporting.
        </p>
        <p>
          Analytical cookies are not required to earn on campaigns or launch
          artist budgets. If we introduce a consent banner for non-essential
          cookies, your choice will be respected for that category.
        </p>
      </LegalSection>

      <LegalSection
        id="manage"
        title="How to Manage or Clear Cookies"
        summary="You control cookies in your browser settings. Clearing site data will sign you out of WE REELS until you log in again."
      >
        <p>
          Most browsers let you block or delete cookies under Settings → Privacy.
          You can remove cookies for wereels domains specifically, or clear all
          browsing data. After clearing, revisit{" "}
          <a href="/login" className="text-[#A5B4FC] hover:underline">
            /login
          </a>{" "}
          to restore your session.
        </p>
        <p>
          Mobile in-app browsers sometimes handle cookies differently. If login
          loops occur inside Instagram or TikTok’s built-in browser, open WE
          REELS in Chrome or Safari instead.
        </p>
        <p>
          For privacy requests beyond cookies (account deletion or data export),
          see our{" "}
          <a href="/privacy-policy" className="text-[#A5B4FC] hover:underline">
            Privacy Policy
          </a>{" "}
          or email privacy@wereels.lk.
        </p>
      </LegalSection>
    </LegalDocShell>
  );
}
