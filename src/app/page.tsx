import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SingerSection } from "@/components/SingerSection";
import { TeamSection } from "@/components/TeamSection";
import { RegisterCTA } from "@/components/RegisterCTA";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Header currentPath="/" />
      <main id="top" className="flex-1">
        <Hero />
        <SingerSection />
        <TeamSection />
        <RegisterCTA />
      </main>
      <Footer />
    </div>
  );
}
