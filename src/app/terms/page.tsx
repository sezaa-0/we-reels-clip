import type { Metadata } from "next";
import { TermsOfServiceView } from "@/components/pages/TermsOfServiceView";

export const metadata: Metadata = {
  title: "Terms of Service | WE REELS",
  description:
    "WE REELS platform rules for creators, artists, fair play, intellectual property, and account termination.",
};

export default function TermsPage() {
  return <TermsOfServiceView />;
}
