import type { Metadata } from "next";
import { SupportView } from "@/components/pages/SupportView";

export const metadata: Metadata = {
  title: "Support | WE REELS",
  description:
    "WE REELS help center — account issues, payments, campaign help, FAQs, and contact support.",
};

export default function SupportPage() {
  return <SupportView />;
}
