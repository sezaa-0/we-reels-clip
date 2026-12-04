import type { Metadata } from "next";
import { PrivacyPolicyView } from "@/components/pages/PrivacyPolicyView";

export const metadata: Metadata = {
  title: "Privacy Policy | WE REELS",
  description:
    "How WE REELS collects, uses, and protects creator and artist data in Sri Lanka.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyView />;
}
