import type { Metadata } from "next";
import { PayoutRatesView } from "@/components/pages/PayoutRatesView";

export const metadata: Metadata = {
  title: "Payout Rates | WE REELS",
  description:
    "Transparent creator payout rates on WE REELS. Estimate earnings, understand view tiers, and withdraw to your Sri Lankan bank account.",
};

export default function PayoutRatesPage() {
  return <PayoutRatesView />;
}
