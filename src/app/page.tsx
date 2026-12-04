import { ArtistShowcase } from "@/components/ArtistShowcase";
import { CreatorStream } from "@/components/landing/CreatorStream";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { InAppBrowserNotice } from "@/components/landing/InAppBrowserNotice";
import { InteractiveFeatureShowcase } from "@/components/landing/InteractiveFeatureShowcase";
import { LiveCampaignsSection } from "@/components/landing/LiveCampaignsSection";
import { PartnersSection } from "@/components/landing/PartnersSection";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B0D12] text-white">
      <InAppBrowserNotice />
      <Navbar />
      <main>
        <HeroSection />
        <InteractiveFeatureShowcase />
        <PartnersSection />
        <ArtistShowcase />
        <HowItWorksSection />
        <CreatorStream />
        <LiveCampaignsSection />
      </main>
      <Footer />
    </div>
  );
}
