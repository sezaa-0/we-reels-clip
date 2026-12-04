"use client";

import { LegalDocShell, LegalSection } from "@/components/pages/doc-shared";

const toc = [
  { id: "eligibility", label: "Account eligibility" },
  { id: "fair-play", label: "Creator fair play" },
  { id: "artist-rules", label: "Artist campaign rules" },
  { id: "ip", label: "Intellectual property" },
  { id: "termination", label: "Termination" },
] as const;

export function TermsOfServiceView() {
  return (
    <LegalDocShell
      title="Terms of Service"
      description="The rules that keep WE REELS fair for creators earning views and artists funding organic music promotion in Sri Lanka."
      updatedAt="27 July 2026"
      toc={toc}
    >
      <LegalSection
        id="eligibility"
        title="Account Eligibility"
        summary="You must be able to enter a binding agreement, provide accurate details, and use WE REELS for legitimate creator or artist activity."
      >
        <p>
          By creating an account you confirm that the information you provide is
          accurate and that you will keep it updated. Creators and artists must
          be legally capable of contracting under applicable Sri Lankan law (or
          the law of your residence if you access the service from abroad).
        </p>
        <p>
          One person should not operate multiple accounts to evade suspensions,
          inflate engagement, or manipulate budgets. We may require identity or
          bank verification before large payouts.
        </p>
        <p>
          You are responsible for safeguarding login credentials. Activity under
          your account is treated as authorised by you unless you promptly report
          unauthorised access to support.
        </p>
      </LegalSection>

      <LegalSection
        id="fair-play"
        title="Creator Fair-Play Rules"
        summary="Real creators get paid for real views. Bots, purchased traffic, and fake engagement are banned and can void earnings."
      >
        <p>
          Creators must submit only public posts that use the designated campaign
          audio and follow mandatory hashtags, mentions, and content guidelines.
          Private, deleted, or misleading links may be rejected.
        </p>
        <p>
          Prohibited conduct includes botting, purchased views, engagement pods
          designed to deceive, audio spoofing, and submitting content you do not
          control. Confirmed manipulation can forfeit pending balances and lead
          to suspension.
        </p>
        <p>
          WE REELS may place clips on hold while reviewing anomalies. We aim to
          explain rejections clearly so genuine creators can correct and
          resubmit.
        </p>
      </LegalSection>

      <LegalSection
        id="artist-rules"
        title="Artist Campaign Rules"
        summary="You fund verified organic reach. Budget spent on approved verified views is generally non-refundable."
      >
        <p>
          Artists launch campaigns by providing cleared audio, budgets, platform
          targets, and payment proof. Campaigns activate after payment review.
          Package CPM rates determine how creator earnings draw down remaining
          budget.
        </p>
        <p>
          Once budget is consumed by verified creator views under campaign rules,
          that portion is non-refundable. Unused budget associated with an
          inactive or completed campaign may be handled according to then-current
          platform policies communicated in Artist Studio.
        </p>
        <p>
          Artists must not upload tracks they cannot lawfully promote. You are
          responsible for brand-safety guidelines you attach to a campaign and
          for reviewing submissions where the product allows.
        </p>
      </LegalSection>

      <LegalSection
        id="ip"
        title="Intellectual Property"
        summary="Artists keep ownership of their music; creators keep ownership of their videos, with a limited licence to use campaign audio."
      >
        <p>
          Artists retain ownership of their compositions and recordings, subject
          to any licences they already hold. By launching a campaign they grant
          WE REELS and participating creators a limited licence to use the
          provided snippet for campaign-related social posts during the campaign
          period.
        </p>
        <p>
          Creators retain rights in their original video performances and edits,
          while granting WE REELS a licence to display links, thumbnails, and
          metrics inside the product for operations and reporting.
        </p>
        <p>
          Platform branding, software, and documentation remain the property of
          WE REELS and its licensors. You may not scrape, reverse engineer, or
          misuse the service beyond normal use.
        </p>
      </LegalSection>

      <LegalSection
        id="termination"
        title="Account Termination"
        summary="You can stop using WE REELS anytime. We can suspend accounts that break these terms or harm the marketplace."
      >
        <p>
          You may close your account by contacting support. Outstanding
          legitimate payouts above the minimum threshold will be handled in good
          faith after fraud checks; unpaid amounts below thresholds may be
          forfeited according to payout rules then in effect.
        </p>
        <p>
          We may suspend or terminate accounts for fair-play violations, unpaid
          or fraudulent artist funding, abuse of other users, or legal risk.
          Where practical we will notify you of the reason.
        </p>
        <p>
          Sections that by nature should survive (intellectual property,
          limitation of liability, and accrued payment obligations) continue
          after termination.
        </p>
      </LegalSection>
    </LegalDocShell>
  );
}
