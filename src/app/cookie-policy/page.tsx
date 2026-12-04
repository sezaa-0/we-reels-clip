import type { Metadata } from "next";
import { CookiePolicyView } from "@/components/pages/CookiePolicyView";

export const metadata: Metadata = {
  title: "Cookie Policy | WE REELS",
  description:
    "How WE REELS uses essential and analytical cookies, and how you can manage them.",
};

export default function CookiePolicyPage() {
  return <CookiePolicyView />;
}
