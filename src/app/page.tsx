import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SingerSection } from "@/components/SingerSection";
import { TicketsSection } from "@/components/TicketsSection";
import { TeamSection } from "@/components/TeamSection";
import { SponsorsSection } from "@/components/SponsorsSection";
import { VenueSection } from "@/components/VenueSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Header currentPath="/" />
      <main id="top" className="flex-1">
        <Hero />
        <SingerSection />
        <TicketsSection />
        <TeamSection />
        <SponsorsSection />
        <VenueSection />
      </main>
      <Footer />
    </div>
  );
}
