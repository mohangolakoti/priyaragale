import Image from "next/image";
import { HOME_COPY, TEAM_INFO, TEAM_MEMBERS } from "@/lib/config";
import { SectionTitle } from "@/components/SectionTitle";

export function TeamSection() {
  return (
    <section id="team" className="bg-cream pb-section">
      <div className="max-w-5xl mx-auto px-5 sm:px-gutter-lg">
        <SectionTitle>{HOME_COPY.teamSectionTitle}</SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-xl mb-gutter-xl">
          <div className="md:col-span-7">
            <div className="relative w-full h-64 sm:h-72 rounded-lg overflow-hidden border border-gold bg-maroon-dark shadow-sm">
              <Image
                src={TEAM_INFO.groupPhoto}
                alt={TEAM_INFO.groupPhotoAlt}
                fill
                sizes="(max-width: 768px) 100vw, 560px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-on-surface">
              {TEAM_INFO.headingLine1}
              <br />
              {TEAM_INFO.headingLine2}
            </h3>
            <p className="font-body italic text-body-lg text-on-surface-muted text-pretty">
              {TEAM_INFO.tagline}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xl pt-gutter-md">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.name}
              className="flex flex-col items-center text-center gap-gutter-sm"
            >
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-gold bg-maroon shadow-sm">
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <span className="font-body text-body-md font-bold text-on-surface">
                {member.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
