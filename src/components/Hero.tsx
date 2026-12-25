import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  ChevronDown,
  Clock,
  MapPin,
  Music,
} from "lucide-react";
import { HERO_CONTENT } from "@/config/content";
import { Countdown } from "@/components/Countdown";
import { PillButton } from "@/components/PillButton";

function InfoIcon({ type }: { type: "calendar" | "location" | "clock" }) {
  switch (type) {
    case "calendar":
      return <Calendar className="w-[18px] h-[18px] text-amber shrink-0" aria-hidden="true" />;
    case "location":
      return <MapPin className="w-[18px] h-[18px] text-amber shrink-0" aria-hidden="true" />;
    case "clock":
      return <Clock className="w-[18px] h-[18px] text-amber shrink-0" aria-hidden="true" />;
  }
}

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-gradient-to-b lg:bg-gradient-to-br from-midnight via-midnight to-wine text-ivory pt-24 md:pt-28"
    >
      {/* Subtle warm ambient bokeh bulbs & spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 md:w-96 md:h-96 rounded-full bg-wine/60 blur-3xl" />
        <div className="absolute top-10 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-auto lg:top-1/4 lg:right-12 w-64 h-64 md:w-72 md:h-72 rounded-full bg-amber/15 blur-3xl" />
        <div className="absolute bottom-24 -left-16 lg:left-1/3 w-48 h-48 rounded-full bg-terracotta/15 blur-3xl" />
        <div className="absolute top-16 right-4 lg:right-1/3 w-10 h-10 md:w-12 md:h-12 rounded-full bg-amber/20 blur-xl" />
        <div className="hidden md:block absolute bottom-1/3 right-20 w-16 h-16 rounded-full bg-amber/15 blur-2xl" />
      </div>

      {/* Main Hero Content */}
      <div
        id="about"
        className="relative z-10 flex-1 flex items-center"
      >
        <div className="w-full max-w-7xl mx-auto px-5 md:px-10 lg:px-20 py-gutter-md lg:py-gutter-xl grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-lg lg:gap-gutter-xl">
          {/* Logo Visual: top on mobile, right on desktop */}
          <div className="order-1 lg:order-2 lg:col-span-5 flex items-center justify-center my-gutter-xs lg:my-0">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-amber/25 blur-2xl lg:blur-3xl scale-110"
              />

              <Music
                aria-hidden="true"
                className="note-orbit-1 absolute -top-2 left-2 lg:-top-4 lg:left-6 w-5 h-5 lg:w-7 lg:h-7 text-amber"
              />
              <Music
                aria-hidden="true"
                className="note-orbit-2 absolute top-1/3 -right-4 lg:-right-6 w-5 h-5 lg:w-6 lg:h-6 text-amber"
              />
              <Music
                aria-hidden="true"
                className="note-orbit-3 absolute -bottom-2 left-6 lg:-bottom-3 lg:left-12 w-4 h-4 lg:w-6 lg:h-6 text-amber"
              />

              {/* Thin Double Amber Ring */}
              <div className="relative rounded-full border border-amber/40 p-2 lg:p-3">
                <div className="rounded-full border border-amber/80 p-1 lg:p-1.5 bg-midnight">
                  <div className="relative w-44 h-44 sm:w-60 sm:h-60 lg:w-80 lg:h-80 rounded-full overflow-hidden bg-midnight">
                    <Image
                      src={HERO_CONTENT.logoSrc}
                      alt={HERO_CONTENT.logoAlt}
                      fill
                      priority
                      sizes="(max-width: 640px) 176px, (max-width: 1024px) 240px, 320px"
                      className="object-cover scale-[1.14]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Copy, Info Glass Strip & Actions: below logo on mobile, left on desktop */}
          <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-gutter-md lg:gap-gutter-lg">
            <span className="inline-flex items-center rounded-full bg-ivory/[0.08] backdrop-blur-md border border-amber/30 px-4 py-1 lg:py-1.5 font-label text-label-sm uppercase text-amber">
              {HERO_CONTENT.eyebrow}
            </span>

            <h1 className="font-display text-[36px] leading-[42px] sm:text-[52px] sm:leading-[58px] lg:text-[72px] lg:leading-[76px] tracking-[-0.5px] lg:tracking-[-1.5px] font-bold text-ivory text-balance">
              {HERO_CONTENT.headingLine1}
              <br />
              <span className="text-outline-amber">
                {HERO_CONTENT.headingAccent}
              </span>
            </h1>

            <p className="font-body text-body-md lg:text-body-lg text-ivory/75 max-w-prose text-pretty">
              {HERO_CONTENT.description}
            </p>

            {/* Info Glass Strip: stacked card on mobile, inline pill on desktop */}
            <div className="w-full lg:w-auto rounded-lg lg:rounded-full bg-ivory/[0.08] backdrop-blur-md border border-amber/30 px-4 lg:px-6 py-2 lg:py-3 flex flex-col lg:flex-row lg:items-center divide-y divide-amber/20 lg:divide-y-0 lg:gap-gutter-lg">
              {HERO_CONTENT.infoItems.map((item, idx) => (
                <div
                  key={item.label}
                  className="flex items-center gap-gutter-sm py-2 lg:py-0"
                >
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:inline-block w-px h-4 bg-amber/30 mr-gutter-sm"
                    />
                  )}
                  <InfoIcon type={item.icon} />
                  <span className="font-label text-label-lg text-ivory">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="w-full lg:w-auto flex flex-col lg:flex-row items-stretch lg:items-center gap-gutter-sm lg:gap-gutter-md pt-gutter-xs">
              <PillButton
                href={HERO_CONTENT.primaryCta.href}
                variant="primary"
                size="lg"
                className="w-full lg:w-auto"
              >
                {HERO_CONTENT.primaryCta.label}
              </PillButton>

              <PillButton
                href={HERO_CONTENT.secondaryCta.href}
                variant="secondary"
                size="lg"
                className="w-full lg:w-auto"
              >
                {HERO_CONTENT.secondaryCta.label}
              </PillButton>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Countdown Row & Scroll Cue */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 md:px-10 lg:px-20 pb-gutter-lg lg:pb-gutter-xl pt-gutter-md flex flex-col items-center gap-gutter-md lg:gap-gutter-lg">
        <Countdown />

        <Link
          href="#singer"
          aria-label="Scroll down to explore"
          className="inline-flex flex-col items-center gap-1 text-ivory/70 hover:text-amber transition-colors duration-state-change"
        >
          <span className="font-label text-label-sm uppercase">
            {HERO_CONTENT.scrollLabel}
          </span>
          <ChevronDown className="w-5 h-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
