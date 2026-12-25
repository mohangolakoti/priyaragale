import { CheckCircle2, Info } from "lucide-react";
import { TICKETS_CONTENT } from "@/config/content";
import { PillButton } from "@/components/PillButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionHeader } from "@/components/SectionHeader";

export function TicketsSection() {
  return (
    <section
      id="tickets"
      aria-label="Tickets"
      className="relative w-full overflow-hidden bg-midnight text-ivory py-16 lg:py-24 px-5 md:px-10 lg:px-20"
    >
      {/* Soft Deep Wine & Amber Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 lg:w-[720px] lg:h-[420px] rounded-full bg-wine/65 blur-3xl" />
        <div className="absolute bottom-0 right-0 lg:right-1/4 w-64 h-64 lg:w-96 lg:h-96 rounded-full bg-wine/45 blur-3xl" />
        <div className="hidden lg:block absolute top-1/2 left-12 w-72 h-72 rounded-full bg-amber/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Section Header */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md lg:gap-gutter-lg">
            <SectionHeader
              eyebrow={TICKETS_CONTENT.eyebrow}
              heading={TICKETS_CONTENT.heading}
              accentWord={TICKETS_CONTENT.headingAccent}
              tone="dark"
            />
            <p className="font-body text-body-md lg:text-body-lg text-ivory/75 max-w-md text-pretty">
              {TICKETS_CONTENT.subtitle}
            </p>
          </div>
        </ScrollReveal>

        {/* Three Ticket Cards: Premium first on mobile, center on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch lg:items-center gap-gutter-lg pt-gutter-sm lg:pt-gutter-md">
          {TICKETS_CONTENT.tiers.map((tier, idx) => {
            const isPremium = tier.key === "premium";
            const isVip = tier.key === "vip";
            const orderClass = isPremium
              ? "order-1 lg:order-2"
              : isVip
                ? "order-2 lg:order-3"
                : "order-3 lg:order-1";

            const cardInner = (
              <article
                className={`rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full backdrop-blur-md ${
                  isPremium
                    ? "bg-gradient-to-b from-wine/90 to-midnight/95 pt-9 pb-9 lg:pt-10 lg:pb-10"
                    : "bg-ivory/[0.08] border border-amber/30"
                }`}
              >
                <header className="flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-label text-label-sm uppercase text-amber">
                        {tier.label}
                      </span>
                      {isVip && tier.badge && (
                        <span className="inline-flex items-center rounded-full border border-amber/40 text-ivory px-2.5 py-0.5 font-label text-label-sm uppercase">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    {tier.pairPriceFormatted && (
                      <span className="inline-flex items-center rounded-full bg-terracotta text-midnight px-3 py-0.5 font-label text-label-sm font-semibold">
                        Any 2 for {tier.pairPriceFormatted}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-gutter-sm">
                    <span className="font-display text-[38px] leading-[44px] lg:text-[56px] lg:leading-[62px] tracking-[-1px] font-bold text-ivory tabular-nums">
                      {tier.priceFormatted}
                    </span>
                    <span className="font-body text-body-md text-ivory/70">
                      per ticket
                    </span>
                  </div>
                </header>

                <ul
                  className={`flex flex-col gap-gutter-sm lg:gap-gutter-md py-gutter-sm border-t ${
                    isPremium ? "border-amber/30" : "border-amber/20"
                  }`}
                >
                  {tier.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-center gap-gutter-sm"
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="w-[18px] h-[18px] text-amber shrink-0"
                      />
                      <span className="font-body text-body-md text-ivory">
                        {perk}
                      </span>
                    </li>
                  ))}
                </ul>

                <footer>
                  <PillButton
                    href={tier.registerHref}
                    variant={isPremium || isVip ? "primary" : "secondary"}
                    size="md"
                    fullWidth
                  >
                    Select {tier.label}
                  </PillButton>
                </footer>
              </article>
            );

            if (isPremium) {
              return (
                <ScrollReveal
                  key={tier.id}
                  delayMs={idx * 100}
                  className={`lg:col-span-4 ${orderClass} h-full`}
                >
                  <div className="relative p-px rounded-xl bg-gradient-to-br from-amber via-terracotta to-amber lg:-my-4 h-full mt-gutter-sm lg:mt-0">
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                      <span className="inline-flex items-center rounded-full bg-amber text-midnight px-4 py-1 font-label text-label-sm uppercase whitespace-nowrap">
                        {tier.badge}
                      </span>
                    </div>
                    {cardInner}
                  </div>
                </ScrollReveal>
              );
            }

            return (
              <ScrollReveal
                key={tier.id}
                delayMs={idx * 100}
                className={`lg:col-span-4 ${orderClass} h-full`}
              >
                {cardInner}
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
