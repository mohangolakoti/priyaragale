import Image from "next/image";
import { AudioLines, ListMusic, Mic, Music, Piano } from "lucide-react";
import { SINGER_SECTION_CONTENT } from "@/config/content";
import { PillButton } from "@/components/PillButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import { InstagramIcon } from "@/components/SocialIcons";

function ChipIcon({ type }: { type: "piano" | "wave" | "queue" }) {
  switch (type) {
    case "piano":
      return (
        <Piano
          aria-hidden="true"
          className="w-4 h-4 lg:w-[18px] lg:h-[18px] text-amber shrink-0"
        />
      );
    case "wave":
      return (
        <AudioLines
          aria-hidden="true"
          className="w-4 h-4 lg:w-[18px] lg:h-[18px] text-amber shrink-0"
        />
      );
    case "queue":
      return (
        <ListMusic
          aria-hidden="true"
          className="w-4 h-4 lg:w-[18px] lg:h-[18px] text-amber shrink-0"
        />
      );
  }
}

export function SingerSection() {
  return (
    <section
      id="singer"
      aria-label="Featured Singer"
      className="relative w-full overflow-hidden bg-gradient-to-b lg:bg-gradient-to-br from-wine via-midnight to-midnight text-ivory py-16 lg:py-24 px-5 md:px-10 lg:px-20 flex items-center justify-center"
    >
      <ScrollReveal className="relative w-full max-w-7xl mx-auto">
        {/* Big Rounded Glass Panel (backdrop-blur on sibling layer so singer drop-shadow blends cleanly) */}
        <div className="relative rounded-lg lg:rounded-xl grid grid-cols-1 lg:grid-cols-12 items-stretch lg:min-h-[640px] overflow-visible">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-lg lg:rounded-xl bg-ivory/[0.08] backdrop-blur-md border border-amber/30"
          />

          {/* Visual Column: Singer Cutout, Glow, Ring, Staff Lines & Floating Notes */}
          <div className="lg:col-span-6 relative flex items-end justify-center pt-gutter-lg lg:pt-gutter-xl px-gutter-md lg:px-gutter-xl">
            {/* Faint Music-Staff Lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 lg:inset-x-6 top-12 lg:top-20 flex flex-col gap-2.5 lg:gap-3 opacity-20"
            >
              <span className="block w-full h-px bg-amber" />
              <span className="block w-full h-px bg-amber" />
              <span className="block w-full h-px bg-amber" />
              <span className="block w-full h-px bg-amber" />
              <span className="block w-full h-px bg-amber" />
            </div>

            {/* Large Amber & Terracotta Radial Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 lg:w-96 lg:h-96 rounded-full bg-amber/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute bottom-12 left-1/3 w-72 h-72 rounded-full bg-terracotta/25 blur-3xl"
            />

            {/* Big Thin Amber Circle Ring Behind Singer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 lg:w-96 lg:h-96 rounded-full border-2 border-amber/60"
            />

            {/* Floating Music Notes */}
            <Music
              aria-hidden="true"
              className="note-orbit-1 pointer-events-none absolute top-8 left-6 lg:top-14 lg:left-12 w-5 h-5 lg:w-7 lg:h-7 text-amber/70"
            />
            <Music
              aria-hidden="true"
              className="note-orbit-2 pointer-events-none absolute top-16 right-6 lg:top-28 lg:right-14 w-5 h-5 lg:w-6 lg:h-6 text-amber/60"
            />
            <Music
              aria-hidden="true"
              className="hidden lg:block note-orbit-3 pointer-events-none absolute bottom-24 left-10 w-6 h-6 text-amber/60"
            />

            {/* Singer Cutout */}
            <div className="relative -mt-10 lg:-mt-16 w-72 h-80 lg:w-full lg:max-w-md lg:h-[680px] overflow-hidden flex items-end justify-center">
              <Image
                src={SINGER_SECTION_CONTENT.photo}
                alt={SINGER_SECTION_CONTENT.photoAlt}
                fill
                sizes="(max-width: 1024px) 288px, 448px"
                className="object-cover object-top lg:object-contain lg:object-bottom"
              />
            </div>

          </div>

          {/* Bio Column: Watermark, Heading, Role, Bio, Chips & Follow CTA */}
          <div className="lg:col-span-6 relative flex flex-col justify-center gap-gutter-md lg:gap-gutter-lg p-gutter-lg lg:p-gutter-xl lg:pr-12 overflow-hidden border-t border-amber/20 lg:border-t-0">
            {/* Faint Outlined 'VOICE' Watermark */}
            <span
              aria-hidden="true"
              className="watermark-voice pointer-events-none select-none absolute top-6 left-4 lg:top-10 lg:left-8 font-display font-bold text-[72px] sm:text-[96px] lg:text-[148px] leading-none uppercase opacity-10"
            >
              {SINGER_SECTION_CONTENT.watermark}
            </span>

            {/* Eyebrow + Two-line Heading */}
            <div className="relative z-10 flex flex-col gap-gutter-xs lg:gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-px w-6 lg:w-8 bg-amber"
                />
                <span className="font-label text-label-sm uppercase text-amber">
                  {SINGER_SECTION_CONTENT.eyebrow}
                </span>
              </div>

              <h2 className="font-display font-bold text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px] lg:text-[56px] lg:leading-[62px] tracking-[-0.5px] lg:tracking-[-1px] text-ivory">
                {SINGER_SECTION_CONTENT.headingPrefix}{" "}
                <span className="text-outline-amber">
                  {SINGER_SECTION_CONTENT.headingAccent}
                </span>
                <br />
                {SINGER_SECTION_CONTENT.headingSuffix}
              </h2>
            </div>

            {/* Role Pill */}
            <div className="relative z-10">
              <span className="inline-flex items-center rounded-full bg-amber text-midnight px-3.5 lg:px-4 py-1 font-label text-label-sm uppercase font-semibold">
                {SINGER_SECTION_CONTENT.role}
              </span>
            </div>

            {/* Bio */}
            <p className="relative z-10 font-body text-body-md lg:text-body-lg text-ivory/75 max-w-prose text-pretty">
              {SINGER_SECTION_CONTENT.bio}
            </p>

            {/* Highlight Chips */}
            <div className="relative z-10 flex flex-wrap items-center gap-gutter-sm lg:gap-gutter-md">
              {SINGER_SECTION_CONTENT.chips.map((chip) => (
                <span
                  key={chip.label}
                  className="inline-flex items-center gap-gutter-xs lg:gap-gutter-sm rounded-full bg-ivory/[0.08] backdrop-blur-md border border-amber/30 px-3.5 py-1.5 lg:px-4 lg:py-2"
                >
                  <ChipIcon type={chip.icon} />
                  <span className="font-label text-label-lg text-ivory">
                    {chip.label}
                  </span>
                </span>
              ))}
            </div>

            {/* Primary Amber Follow CTA */}
            <div className="relative z-10 flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <PillButton
                href={SINGER_SECTION_CONTENT.ctaHref}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                ariaLabel={`Follow ${SINGER_SECTION_CONTENT.name} on Instagram`}
                external
              >
                <InstagramIcon className="w-5 h-5" />
                {SINGER_SECTION_CONTENT.ctaLabel}
              </PillButton>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
