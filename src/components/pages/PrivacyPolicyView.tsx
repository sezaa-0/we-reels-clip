"use client";

import { LegalDocShell, LegalSection } from "@/components/pages/doc-shared";

const toc = [
  { id: "collection", label: "Data collection" },
  { id: "usage", label: "Data usage" },
  { id: "sharing", label: "Third-party sharing" },
  { id: "rights", label: "Your rights" },
] as const;

export function PrivacyPolicyView() {
  return (
    <LegalDocShell
      title="Privacy Policy"
      description="How WE REELS — a Sri Lankan music promotion platform — collects, uses, and protects information for creators, artists, and labels."
      updatedAt="27 July 2026"
      toc={toc}
    >
      <LegalSection
        id="collection"
        title="Data Collection"
        summary="We only collect what we need to run your account, verify social posts, and pay you (or charge campaign budgets) correctly."
      >
        <p>
          When you create an account we process identity and contact details such
          as your name, email address, phone/WhatsApp number, and role (creator
          or artist). Authentication is handled via secure session cookies and
          providers such as email/password and optional Google sign-in.
        </p>
        <p>
          Creators may share social profile links, platform handles, and
          verification proofs for TikTok, Instagram, and Facebook pages. Artists
          may share social handles, campaign audio links, bank slip uploads for
          campaign funding, and content guidelines.
        </p>
        <p>
          For payouts we collect bank account details you voluntarily submit so
          we can settle LKR withdrawals to Sri Lankan banks. We do not ask for
          card PANs or store unnecessary payment credentials beyond what
          settlement requires.
        </p>
      </LegalSection>

      <LegalSection
        id="usage"
        title="Data Usage"
        summary="Your data powers dashboards, view verification, fraud prevention, and customer support — not ads sold to strangers."
      >
        <p>
          We use account and campaign data to operate Artist Studio and the
          Creator Dashboard, match submissions to campaigns, calculate earnings
          at agreed CPM rates, and send transactional alerts (for example
          WhatsApp status updates where you have provided a number).
        </p>
        <p>
          Analytics on the platform help artists understand verified reach and
          help us improve product reliability. Aggregated, non-identifying
          metrics may be used internally to measure marketplace health.
        </p>
        <p>
          We may process data to detect abuse (bot views, fake engagement,
          duplicate accounts) and to comply with accounting or legal obligations
          applicable in Sri Lanka.
        </p>
      </LegalSection>

      <LegalSection
        id="sharing"
        title="Third-Party Sharing"
        summary="We share limited data with infrastructure partners like Supabase and payment/settlement providers — never by selling your personal information."
      >
        <p>
          WE REELS relies on trusted processors to host the product. Personal
          data may be stored or processed by our database and auth provider (for
          example Supabase), file storage for proofs and bank slips, and email
          delivery for verification messages.
        </p>
        <p>
          Audio fingerprinting and view integrity may involve specialised
          verification partners. Social platforms receive only what is necessary
          when you connect or submit public post URLs.
        </p>
        <p>
          Bank transfers require sharing payout instructions with financial
          partners. We do not sell personal data to data brokers. If the law
          requires disclosure, we will limit scope to what is legally necessary.
        </p>
      </LegalSection>

      <LegalSection
        id="rights"
        title="User Rights"
        summary="You can ask to access, correct, or delete personal data — with limited exceptions for fraud prevention and legal record-keeping."
      >
        <p>
          You may request a copy of personal data we hold, ask us to correct
          inaccuracies, disconnect social pages, or delete your account. Email{" "}
          <a
            href="mailto:privacy@wereels.lk"
            className="text-[#A5B4FC] hover:underline"
          >
            privacy@wereels.lk
          </a>{" "}
          from the address on your account.
        </p>
        <p>
          We may retain certain transaction, payout, and fraud-prevention records
          for a limited period as required for accounting, dispute resolution, or
          legal compliance even after account closure.
        </p>
        <p>
          If you believe we have mishandled your data, contact us first so we can
          resolve it quickly. You may also have rights under applicable Sri
          Lankan privacy and consumer rules.
        </p>
      </LegalSection>
    </LegalDocShell>
  );
}
