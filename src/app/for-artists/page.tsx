import type { Metadata } from "next";
import { ForArtistsView } from "@/components/pages/ForArtistsView";

export const metadata: Metadata = {
  title: "For Artists | WE REELS",
  description:
    "Stop wasting money on dead ads. Turn your song into the next viral trend with WE REELS creator campaigns across TikTok, Instagram, and Facebook.",
};

export default function ForArtistsPage() {
  return <ForArtistsView />;
}
