import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EdisonBulbs } from "@/components/EdisonBulbs";
import { RegistrationForm } from "@/components/RegistrationForm";

export const metadata = {
  title: "Register — Priya Raagale",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-maroon via-maroon to-maroon-dark text-cream">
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
          <div className="w-full max-w-4xl bg-cream text-on-surface rounded-xl border border-gold shadow-2xl p-5 sm:p-gutter-xl flex flex-col gap-gutter-xl">
            <div className="text-center flex flex-col items-center gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
              <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                ♫ Register for the Jamming Session
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted">
                Let&apos;s be a part of this musical journey!
              </p>
            </div>

            <RegistrationForm />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
