import type { Metadata } from "next";
import { ArtistGuideView } from "@/components/pages/ArtistGuideView";

export const metadata: Metadata = {
  title: "Artist Guide | WE REELS",
  description:
    "Maximize campaign ROI on WE REELS — audio snippets, budgets, analytics, and content rights for artists and labels.",
};

export default function ArtistGuidePage() {
  return <ArtistGuideView />;
}
