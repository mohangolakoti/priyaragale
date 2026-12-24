import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import { EdisonBulbs } from "@/components/EdisonBulbs";
import { MusicStaffDivider } from "@/components/MusicStaffDivider";

export function HeroSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-hero-gradient text-ivory pt-gutter-xl pb-section"
    >
      {/* Warm stage radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_40%,rgb(var(--color-amber-rgb)_/_0.22),transparent_55%)]"
      />

      {/* Soft bokeh bulbs */}
      <div aria-hidden="true" className="bokeh-orb w-24 h-24 top-12 left-8 opacity-40" />
      <div aria-hidden="true" className="bokeh-orb w-16 h-16 top-40 left-[42%] opacity-50" />
      <div aria-hidden="true" className="bokeh-orb w-28 h-28 bottom-28 right-[38%] opacity-35" />
      <div aria-hidden="true" className="bokeh-orb w-20 h-20 top-24 right-10 opacity-45" />

      {/* Hanging Edison Bulbs */}
      <EdisonBulbs className="absolute top-0 right-12 hidden md:flex" />

      {/* Floating amber music notes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-w-6xl mx-auto">
        <svg
          className="absolute top-14 left-1/2 w-6 h-6 text-amber/75"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
        </svg>
        <svg
          className="absolute bottom-28 left-1/3 w-5 h-5 text-amber/60"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
        </svg>
        <svg
          className="absolute top-36 right-1/3 w-7 h-7 text-amber/50"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 17H5c-1.1 0-2-.9-2-2s.9-2 2-2h2V5l11-2v11c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2h.5V6.2L9 7.6V17z" />
        </svg>
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-gutter-lg pt-gutter-lg pb-gutter-xl grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-xl">
        {/* Hero Left Copy */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-gutter-md z-10">
          <h1 className="font-telugu text-display-lg-mobile sm:text-display-lg text-amber drop-shadow-sm">
            {EVENT_INFO.titleTelugu}
          </h1>

          <p className="font-script text-script-lg-mobile sm:text-script-lg text-ivory -mt-gutter-sm">
            {EVENT_INFO.subtitle}
          </p>

          {/* Tagline with flanking amber rules */}
          <div className="flex items-center gap-gutter-md w-full max-w-md justify-center lg:justify-start my-gutter-xs">
            <span className="h-px flex-1 bg-amber/60" />
            <span className="font-label text-label-sm text-ivory/75 uppercase whitespace-nowrap">
              {EVENT_INFO.tagline}
            </span>
            <span className="h-px flex-1 bg-amber/60" />
          </div>

          <p className="font-body text-body-lg text-ivory max-w-lg text-pretty">
            {EVENT_INFO.description}
          </p>

          {/* Date & Location */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-gutter-lg text-ivory/75 pt-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <CalendarDays className="w-5 h-5 text-amber" aria-hidden="true" />
              <span className="font-body text-body-md font-semibold">
                {EVENT_INFO.dates}
              </span>
            </div>
            <span aria-hidden="true" className="text-amber/60">
              |
            </span>
            <div className="flex items-center gap-gutter-sm">
              <MapPin className="w-5 h-5 text-amber" aria-hidden="true" />
              <span className="font-body text-body-md font-semibold">
                {EVENT_INFO.location}
              </span>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="pt-gutter-md">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-amber text-midnight border border-amber px-gutter-xl py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-terracotta hover:border-terracotta hover:text-ivory shadow-lg"
            >
              Register Now →
            </Link>
          </div>
        </div>

        {/* Hero Right Visual: Transparent Gold Vintage Microphone */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end relative">
          <div className="relative w-64 sm:w-80 lg:w-96 aspect-[3/4]">
            <Image
              src="/images/hero_microphone.png"
              alt="Vintage metallic gold condenser microphone under warm stage lights"
              fill
              priority
              sizes="(max-width: 640px) 256px, (max-width: 1024px) 320px, 384px"
              className="object-contain object-center drop-shadow-[0_18px_36px_rgba(13,4,7,0.65)]"
            />
          </div>
        </div>
      </div>

      <MusicStaffDivider />
    </section>
  );
}
