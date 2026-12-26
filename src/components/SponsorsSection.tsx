import Image from "next/image";
import { ArrowUpRight, MessageCircle, Music } from "lucide-react";
import {
  SPONSORS_COPY,
  SPONSORS_LIST,
  type SponsorEntry,
} from "@/config/sponsors";
import { PillButton } from "@/components/PillButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionHeader } from "@/components/SectionHeader";

function SponsorLogoCard({
  sponsor,
  size,
}: {
  sponsor: SponsorEntry;
  size: "title" | "associate" | "partner";
}) {
  const heightClass =
    size === "title"
      ? "h-28 sm:h-32 px-8 py-6"
      : size === "associate"
        ? "h-24 px-6 py-5"
        : "h-20 px-4 py-4";

  const content = (
    <div
      className={`group w-full ${heightClass} rounded-lg flex items-center justify-center transition-colors duration-state-change`}
    >
      <div className="relative w-full h-full items-center justify-center flex justify-items-center">
        <Image
          src={sponsor.logo}
          alt={sponsor.name}
          fill
          sizes={
            size === "title"
              ? "(max-width: 768px) 90vw, 480px"
              : size === "associate"
                ? "(max-width: 768px) 45vw, 280px"
                : "(max-width: 768px) 42vw, 180px"
          }
          className="object-contain opacity-70 transition-[filter,opacity] duration-300 ease-out group-hover:grayscale-0 group-hover:opacity-100"
        />
      </div>
    </div>
  );

  if (sponsor.url) {
    return (
      <a
        href={sponsor.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={sponsor.name}
        className="block w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber rounded-lg"
      >
        {content}
      </a>
    );
  }

  return content;
}

export function SponsorsSection() {
  const titleSponsors = SPONSORS_LIST.filter((s) => s.tier === "title");
  const associateSponsors = SPONSORS_LIST.filter((s) => s.tier === "associate");
  const partners = SPONSORS_LIST.filter((s) => s.tier === "partner");
  const supportingSponsors = SPONSORS_LIST.filter(
    (s) => s.tier === "supporting"
  );
  const contentSponsors = SPONSORS_LIST.filter((s) => s.tier === "content");
  const hasSponsors = SPONSORS_LIST.length > 0;
  const marqueeCopies = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className="w-full bg-ivory flex flex-col">
      {/* Slim Repeating Outlined Marquee Band */}
      <div
  aria-label="Sing Connect Feel Marquee"
  className="marquee-wrapper w-full bg-wine border-y border-amber/30 py-3 lg:py-4 overflow-hidden"
>
  <div className="animate-marquee flex w-max items-center gap-6 lg:gap-10">
    {Array.from({ length: 6 }).map((_, index) => (
      <span
        key={index}
        aria-hidden={index !== 0 ? true : undefined}
        className="font-display font-bold text-[28px] leading-[34px] lg:text-[52px] lg:leading-[58px] text-outline-ivory uppercase tracking-widest whitespace-nowrap"
      >
        {SPONSORS_COPY.marqueeText}
      </span>
    ))}
  </div>
</div>

      {/* Main Warm Ivory Sponsors Section */}
      <section
        id="sponsors"
        aria-label="Sponsors"
        className="relative w-full bg-ivory py-16 lg:py-24 px-5 md:px-10 lg:px-20 flex flex-col items-center gap-gutter-lg lg:gap-gutter-xl overflow-hidden"
      >
        {/* Faint Staff-Line Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col gap-4 opacity-10"
        >
          <span className="block w-full h-px bg-rose" />
          <span className="block w-full h-px bg-rose" />
          <span className="block w-full h-px bg-rose" />
          <span className="block w-full h-px bg-rose" />
          <span className="block w-full h-px bg-rose" />
        </div>

        {/* Large Rounded Wine-to-Midnight Panel */}
        <ScrollReveal className="relative z-10 w-full max-w-6xl mx-auto">
          <div className="relative rounded-lg lg:rounded-xl bg-gradient-to-br from-wine via-midnight to-midnight border border-amber/30 shadow-wine-lg p-gutter-lg lg:p-10 overflow-hidden flex flex-col gap-gutter-lg lg:gap-gutter-xl">
            {/* Soft Warm Amber & Terracotta Ambient Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 lg:-top-24 lg:-right-24 w-56 h-56 lg:w-96 lg:h-96 rounded-full bg-amber/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-terracotta/10 blur-3xl"
            />

            {/* Header Row */}
            <header className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-sm lg:gap-gutter-xl">
              <SectionHeader
                eyebrow={SPONSORS_COPY.eyebrow}
                heading={SPONSORS_COPY.heading}
                accentWord={SPONSORS_COPY.headingAccent}
                tone="dark"
              />
              <p className="font-body text-body-md lg:text-body-lg text-ivory/75 max-w-sm lg:text-right">
                {SPONSORS_COPY.subtitle}
              </p>
            </header>

            {hasSponsors ? (
              <div className="relative z-10 flex flex-col gap-gutter-lg lg:gap-gutter-xl">
                {titleSponsors.length > 0 && (
                  <div className="flex flex-col items-center gap-gutter-xs lg:gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase tracking-widest text-amber">
                      {SPONSORS_COPY.tierLabels.title}
                    </span>
                    <div className="w-full max-w-xl grid grid-cols-1 gap-gutter-md">
                      {titleSponsors.map((sponsor) => (
                        <SponsorLogoCard
                          key={sponsor.name}
                          sponsor={sponsor}
                          size="title"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {associateSponsors.length > 0 && (
                  <div className="flex flex-col items-center gap-gutter-xs lg:gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase tracking-widest text-amber">
                      {SPONSORS_COPY.tierLabels.associate}
                    </span>
                    <div className="w-full grid grid-cols-2 lg:grid-cols-3 items-stretch gap-gutter-sm lg:gap-gutter-md">
                      {associateSponsors.map((sponsor) => (
                        <SponsorLogoCard
                          key={sponsor.name}
                          sponsor={sponsor}
                          size="associate"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {partners.length > 0 && (
                  <div className="flex flex-col items-center gap-gutter-xs lg:gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase tracking-widest text-amber">
                      {SPONSORS_COPY.tierLabels.partner}
                    </span>
                    <div className="w-full flex flex-wrap justify-center items-center">
                      {partners.map((sponsor) => (
                        <div
                          key={sponsor.name}
                          className="w-full max-w-[18rem]"
                        >
                          <SponsorLogoCard sponsor={sponsor} size="partner" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {supportingSponsors.length > 0 && (
                  <div className="flex flex-col items-center gap-gutter-xs lg:gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase tracking-widest text-amber">
                      {SPONSORS_COPY.tierLabels.supporting}
                    </span>
                    <div className="w-full flex flex-wrap justify-center items-center">
                      {supportingSponsors.map((sponsor) => (
                        <div
                          key={sponsor.name}
                          className="w-full max-w-[18rem]"
                        >
                          <SponsorLogoCard sponsor={sponsor} size="partner" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {contentSponsors.length > 0 && (
                  <div className="flex flex-col items-center gap-gutter-xs lg:gap-gutter-sm">
                    <span className="font-label text-label-sm uppercase tracking-widest text-amber">
                      {SPONSORS_COPY.tierLabels.content}
                    </span>
                    <div className="w-full flex flex-wrap justify-center items-center">
                      {contentSponsors.map((sponsor) => (
                        <div
                          key={sponsor.name}
                          className="w-full max-w-[18rem]"
                        >
                          <SponsorLogoCard sponsor={sponsor} size="partner" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Empty State Card */
              <div className="relative z-10 w-full max-w-2xl mx-auto rounded-lg bg-ivory/[0.08] backdrop-blur-md border border-amber/30 px-6 py-8 flex items-center justify-center gap-gutter-sm">
                <Music
                  aria-hidden="true"
                  className="w-5 h-5 lg:w-6 lg:h-6 text-amber shrink-0"
                />
                <span className="font-title text-body-lg lg:text-title-lg text-ivory">
                  {SPONSORS_COPY.emptyMessage}
                </span>
              </div>
            )}

            {/* Bottom CTA */}
            <footer className="relative z-10 flex flex-col items-center gap-gutter-xs pt-gutter-xs lg:pt-gutter-sm">
              <PillButton
                href={SPONSORS_COPY.ctaHref}
                variant="secondary"
                size="md"
                external
                className="w-full sm:w-auto"
              >
                <span>{SPONSORS_COPY.ctaLabel}</span>
                <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </PillButton>
              <p className="font-body text-body-md text-ivory/75 flex items-center gap-1.5">
                <MessageCircle
                  aria-hidden="true"
                  className="w-4 h-4 text-amber"
                />
                <span>{SPONSORS_COPY.ctaNote}</span>
              </p>
            </footer>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
