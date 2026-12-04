import type { Metadata } from "next";
import { LiveCampaignsView } from "@/components/pages/LiveCampaignsView";

export const metadata: Metadata = {
  title: "Live Campaigns | WE REELS",
  description:
    "Discover trending tracks and start earning immediately on WE REELS live campaigns.",
};

export default function CampaignsPage() {
  return <LiveCampaignsView />;
}
