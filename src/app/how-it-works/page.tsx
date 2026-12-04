import type { Metadata } from "next";
import { HowItWorksView } from "@/components/pages/HowItWorksView";

export const metadata: Metadata = {
  title: "How It Works | WE REELS",
  description:
    "Turn your views into real income. Learn how WE REELS connects creators with artists — and how you earn from organic reach, step by step.",
};

export default function HowItWorksPage() {
  return <HowItWorksView />;
}
