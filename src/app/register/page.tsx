import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EdisonBulbs } from "@/components/EdisonBulbs";
import { RegistrationForm } from "@/components/RegistrationForm";
import type { TicketTier } from "@/types/database";

export const metadata = {
  title: "Register — Priya Raagaalee",
};

const TIER_PARAM_MAP: Record<string, TicketTier> = {
  standard: "Standard",
  premium: "Premium",
  vip: "VIP",
};

interface RegisterPageProps {
  searchParams?: Promise<{ tier?: string | string[] }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const rawTier = Array.isArray(params?.tier) ? params?.tier[0] : params?.tier;
  const initialTier = rawTier
    ? TIER_PARAM_MAP[rawTier.toLowerCase()]
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-page-gradient text-ivory">
      <Header currentPath="/register" />

      <div className="relative flex-1 overflow-hidden">
        <div aria-hidden="true" className="bokeh-orb w-28 h-28 top-16 left-6 opacity-35" />
        <div aria-hidden="true" className="bokeh-orb w-24 h-24 top-32 right-8 opacity-35" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 hidden md:flex justify-between px-gutter-xl opacity-80"
        >
          <EdisonBulbs />
          <EdisonBulbs />
        </div>

        <main className="relative z-10 py-gutter-xl px-4 sm:px-gutter-lg flex justify-center items-start">
          <div className="w-full max-w-4xl bg-ivory text-midnight/85 rounded-xl border border-amber shadow-2xl p-5 sm:p-gutter-xl flex flex-col gap-gutter-xl">
            <div className="text-center flex flex-col items-center gap-gutter-xs border-b border-wine/20 pb-gutter-lg">
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-wine">
                Register for the Jamming Session
              </h1>
              <p className="font-body text-body-lg text-wine/70">
                Let&apos;s be a part of this musical journey!
              </p>
            </div>

            <RegistrationForm initialTier={initialTier} />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
