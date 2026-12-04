import type { Metadata } from "next";
import { CreatorGuideView } from "@/components/pages/CreatorGuideView";

export const metadata: Metadata = {
  title: "Creator Guide | WE REELS",
  description:
    "Masterclass for WE REELS creators — choosing campaigns, viral reel practices, view verification, and payouts.",
};

export default function CreatorGuidePage() {
  return <CreatorGuideView />;
}
