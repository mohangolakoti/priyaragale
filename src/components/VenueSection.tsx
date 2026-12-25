import {
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  ParkingSquare,
  QrCode,
} from "lucide-react";
import { FINAL_CTA_CONTENT } from "@/config/content";
import { VENUE_CONFIG, type VenueInfoItem } from "@/config/venue";
import { GlassCard } from "@/components/GlassCard";
import { PillButton } from "@/components/PillButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionHeader } from "@/components/SectionHeader";
import { VenueMapCard } from "@/components/VenueMapCard";

function InfoListIcon({ type }: { type: VenueInfoItem["icon"] }) {
  switch (type) {
    case "parking":
      return (
        <ParkingSquare
          aria-hidden="true"
          className="w-[18px] h-[18px] lg:w-5 lg:h-5 text-amber shrink-0"
        />
      );
    case "clock":
      return (
        <Clock
          aria-hidden="true"
          className="w-[18px] h-[18px] lg:w-5 lg:h-5 text-amber shrink-0"
        />
      );
    case "qr":
      return (
        <QrCode
          aria-hidden="true"
          className="w-[18px] h-[18px] lg:w-5 lg:h-5 text-amber shrink-0"
        />
      );
  }
}

export function VenueSection() {
  return (
    <section
      id="venue"
      aria-label="Venue"
      className="relative w-full overflow-hidden bg-midnight text-ivory py-16 lg:py-24 px-5 md:px-10 lg:px-20 flex flex-col gap-gutter-lg lg:gap-gutter-xl"
    >
      {/* Soft Wine & Amber Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-0 lg:-top-24 lg:left-1/4 w-72 h-72 lg:w-[520px] lg:h-[520px] rounded-full bg-wine/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute bottom-1/4 -right-24 w-96 h-96 rounded-full bg-amber/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Header */}
        <ScrollReveal>
          <SectionHeader
            eyebrow={VENUE_CONFIG.eyebrow}
            heading={VENUE_CONFIG.heading}
            accentWord={VENUE_CONFIG.headingAccent}
            tone="dark"
          />
        </ScrollReveal>

        {/* Large Rounded Glass Panel: Map Left, Details Right */}
        <ScrollReveal delayMs={100}>
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none blur-sm"
            >
              <GlassCard className="w-full p-gutter-md lg:p-8 bg-ivory/[0.06] grid grid-cols-1 lg:grid-cols-2 items-stretch gap-gutter-lg lg:gap-gutter-xl">
                <VenueMapCard
                  venueName={VENUE_CONFIG.name}
                  city={VENUE_CONFIG.city}
                  directionsUrl={VENUE_CONFIG.directionsUrl}
                  mapEmbedUrl={VENUE_CONFIG.mapEmbedUrl}
                />

                <div className="flex flex-col justify-center gap-gutter-md lg:gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-title-lg lg:text-headline-md text-ivory">
                      {VENUE_CONFIG.name}
                    </h3>
                    <p className="font-body text-body-md text-ivory/75">
                      {VENUE_CONFIG.address}
                    </p>
                  </div>

                  {/* Data-driven Schedule Cards (supports 1 or multiple days) */}
                  <div className="flex flex-col gap-gutter-sm">
                    {VENUE_CONFIG.schedule.map((item) => (
                      <div
                        key={`${item.dateLabel}-${item.time}`}
                        className="rounded-lg bg-ivory/[0.06] border border-amber/30 p-3.5 lg:p-5 flex flex-wrap items-center justify-between gap-2 lg:gap-gutter-md"
                      >
                        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
                          <span className="w-9 h-9 lg:w-11 lg:h-11 rounded-full bg-amber/15 border border-amber/35 text-amber flex items-center justify-center shrink-0">
                            <Calendar
                              aria-hidden="true"
                              className="w-[18px] h-[18px] lg:w-[22px] lg:h-[22px]"
                            />
                          </span>
                          <div className="flex flex-col">
                            <span className="font-label text-label-sm uppercase text-amber tracking-wider">
                              Event Date
                            </span>
                            <span className="font-title text-label-lg lg:text-title-lg font-bold text-ivory">
                              {item.dateLabel}
                            </span>
                          </div>
                        </div>

                        <span className="inline-flex items-center rounded-full bg-midnight/60 border border-amber/35 px-3 lg:px-4 py-1 lg:py-1.5 font-label text-label-sm lg:text-label-lg text-amber tabular-nums shrink-0">
                          {item.time}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Info List */}
                  <ul className="flex flex-col gap-gutter-xs lg:gap-gutter-sm pt-gutter-sm lg:pt-gutter-md border-t border-amber/20">
                    {VENUE_CONFIG.infoItems.map((item) => (
                      <li
                        key={item.text}
                        className="flex items-center gap-gutter-sm text-ivory"
                      >
                        <InfoListIcon type={item.icon} />
                        <span className="font-body text-body-md text-ivory">
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </GlassCard>
            </div>
            <div
              role="status"
              className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-midnight/30 p-gutter-md text-center"
            >
              <div className="flex items-center gap-gutter-md rounded-2xl border border-amber/50 bg-midnight/90 px-5 py-4 sm:px-7 sm:py-5 text-left shadow-wine-lg backdrop-blur-md">
                <span className="w-11 h-11 rounded-full bg-amber/15 border border-amber/40 text-amber flex items-center justify-center shrink-0">
                  <MapPin aria-hidden="true" className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-label text-label-sm uppercase tracking-[0.18em] text-amber">
                    Location announcement
                  </p>
                  <p className="font-display font-bold text-title-lg lg:text-headline-md leading-tight text-ivory">
                    Venue details
                  </p>
                  <p className="font-body text-body-md text-ivory/70">
                    Coming soon
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Final CTA Banner */}
        <ScrollReveal delayMs={200}>
          <div className="relative rounded-lg lg:rounded-xl overflow-hidden bg-gradient-to-br lg:bg-gradient-to-r from-wine via-rose to-wine border border-amber/40 p-gutter-lg lg:px-10 lg:py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-md lg:gap-gutter-xl">
            {/* Subtle Rose Illustration in Corner */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 -right-8 lg:-bottom-10 lg:-right-10 w-36 h-36 lg:w-56 lg:h-56 text-ivory/15 rotate-12"
              viewBox="0 0 200 200"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="95" cy="95" r="24" />
              <path d="M95 71c16-12 36 2 30 22-4 14-20 20-34 12" />
              <path d="M72 95c-10-18 8-38 28-30 14 6 18 22 8 36" />
              <path d="M95 120c-18 10-38-8-30-28 6-14 22-18 36-8" />
              <path d="M120 95c10 18-8 38-28 30-14-6-18-22-8-36" />
              <path d="M95 125c0 24 12 42 30 55" />
            </svg>

            <h2 className="relative z-10 font-display font-bold text-[30px] leading-[36px] lg:text-[56px] lg:leading-[62px] tracking-[-0.5px] lg:tracking-[-1px] text-ivory text-balance">
              {FINAL_CTA_CONTENT.heading}{" "}
              <span className="text-outline-amber">
                {FINAL_CTA_CONTENT.headingAccent}
              </span>
            </h2>

            <PillButton
              href={FINAL_CTA_CONTENT.ctaHref}
              variant="primary"
              size="lg"
              className="relative z-10 w-full lg:w-auto shrink-0"
            >
              <span>{FINAL_CTA_CONTENT.ctaLabel}</span>
              <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
            </PillButton>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
