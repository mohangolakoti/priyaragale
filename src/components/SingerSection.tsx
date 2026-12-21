import Image from "next/image";
import { HOME_COPY, SINGER_INFO, SOCIAL_LINKS } from "@/lib/config";
import { SectionTitle } from "@/components/SectionTitle";
import { InstagramIcon, SpotifyIcon, YouTubeIcon } from "@/components/SocialIcons";

export function SingerSection() {
  return (
    <section id="singer" className="bg-cream py-section">
      <div className="max-w-5xl mx-auto px-5 sm:px-gutter-lg">
        <SectionTitle>{HOME_COPY.singerSectionTitle}</SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-gutter-xl">
          <div className="md:col-span-5">
            <div className="relative w-full h-72 sm:h-80 rounded-lg overflow-hidden border border-gold bg-maroon-dark shadow-sm">
              <Image
                src={SINGER_INFO.photo}
                alt={`${SINGER_INFO.name} performing live on stage`}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left gap-gutter-sm">
            <h3 className="font-headline text-headline-md text-on-surface">
              {SINGER_INFO.name}
            </h3>
            <p className="font-title text-title-lg italic text-on-surface-muted">
              {SINGER_INFO.role}
            </p>
            <p className="font-body text-body-lg text-on-surface max-w-prose text-pretty pt-gutter-xs">
              {SINGER_INFO.bio}
            </p>

            <div className="flex items-center gap-gutter-md pt-gutter-sm">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${SINGER_INFO.name} on Instagram`}
                className="text-on-surface hover:text-maroon transition-colors duration-state-change"
              >
                <InstagramIcon />
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${SINGER_INFO.name} on YouTube`}
                className="text-on-surface hover:text-maroon transition-colors duration-state-change"
              >
                <YouTubeIcon />
              </a>
              <a
                href={SOCIAL_LINKS.spotify}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${SINGER_INFO.name} on Spotify`}
                className="text-on-surface hover:text-maroon transition-colors duration-state-change"
              >
                <SpotifyIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
