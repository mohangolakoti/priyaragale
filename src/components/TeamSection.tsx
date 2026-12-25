import Image from "next/image";
import { TEAM_MEMBERS_DATA, TEAM_SECTION_COPY } from "@/config/team";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TeamMemberCards } from "@/components/TeamMemberCards";

export function TeamSection() {
  return (
    <section
      id="team"
      aria-label="Organising Team"
      className="relative w-full overflow-hidden bg-ivory py-16 lg:py-24 px-5 md:px-10 lg:px-20 flex items-center"
    >
      {/* Faint Staff-Line Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/4 lg:top-1/3 flex flex-col gap-3 lg:gap-4 opacity-10"
      >
        <span className="block w-full h-px bg-rose" />
        <span className="block w-full h-px bg-rose" />
        <span className="block w-full h-px bg-rose" />
        <span className="block w-full h-px bg-rose" />
        <span className="block w-full h-px bg-rose" />
      </div>

      {/* Outlined Rose Illustrations in Two Corners */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -left-8 lg:-top-10 lg:-left-10 w-40 h-40 lg:w-64 lg:h-64 text-rose/15"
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
        <path d="M106 146c14-10 26-8 32 2-12 10-22 10-32-2z" />
      </svg>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -right-8 lg:-bottom-10 lg:-right-10 w-40 h-40 lg:w-64 lg:h-64 text-rose/15 rotate-180"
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
        <path d="M106 146c14-10 26-8 32 2-12 10-22 10-32-2z" />
      </svg>

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center gap-gutter-lg lg:gap-gutter-xl">
        {/* Centered Header */}
        <ScrollReveal>
          <header className="flex flex-col items-center text-center gap-gutter-xs lg:gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                aria-hidden="true"
                className="inline-block h-px w-5 lg:w-8 bg-rose"
              />
              <span className="font-label text-label-sm uppercase text-rose">
                {TEAM_SECTION_COPY.eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-px w-5 lg:w-8 bg-rose"
              />
            </div>

            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-wine">
              {TEAM_SECTION_COPY.heading}{" "}
              <span className="text-outline-rose">
                {TEAM_SECTION_COPY.headingAccent}
              </span>
            </h2>

            <p className="font-body text-body-md lg:text-body-lg text-wine/80">
              {TEAM_SECTION_COPY.tagline}
            </p>
          </header>
        </ScrollReveal>

        {/* Centered Wide Group Photo */}
        <ScrollReveal className="w-full max-w-4xl mx-auto">
          <div className="relative w-full">
            <div className="relative h-56 sm:h-72 lg:h-[380px] mb-20 rounded-lg lg:rounded-xl overflow-hidden bg-ivory-50 border border-amber/70 shadow-wine">
              <Image
                src={TEAM_SECTION_COPY.groupPhoto}
                alt={TEAM_SECTION_COPY.groupPhotoAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 92vw, 896px"
                className="object-cover object-[50%_22%]"
              />
            </div>

            
          </div>
        </ScrollReveal>

        {/* Interactive 4-Member Card Row (2x2 on mobile, 4 in a row on desktop) */}
        <TeamMemberCards members={TEAM_MEMBERS_DATA} />
      </div>
    </section>
  );
}
