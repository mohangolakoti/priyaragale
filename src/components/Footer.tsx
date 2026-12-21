import { EVENT_INFO, SOCIAL_LINKS } from "@/lib/constants";
import { InstagramIcon, SpotifyIcon, YouTubeIcon } from "@/components/SocialIcons";

export function Footer() {
  return (
    <footer className="bg-maroon-dark border-t border-gold/50 text-cream">
      <div className="max-w-6xl mx-auto px-5 sm:px-gutter-lg py-gutter-xl flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
        <div className="flex flex-col items-center md:items-start leading-none">
          <span className="font-telugu text-title-lg text-gold-light">
            {EVENT_INFO.titleTelugu}
          </span>
          <span className="font-label text-[10px] tracking-[2.4px] text-gold-pale/80 uppercase mt-1">
            Jamming Session
          </span>
        </div>

        <p className="font-body italic text-body-md text-gold-pale text-center">
          {EVENT_INFO.footerLine} ♥
        </p>

        <div className="flex items-center gap-gutter-md">
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Priya Raagale on Instagram"
            className="text-gold-pale hover:text-gold-light transition-colors duration-state-change"
          >
            <InstagramIcon />
          </a>
          <a
            href={SOCIAL_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Priya Raagale on YouTube"
            className="text-gold-pale hover:text-gold-light transition-colors duration-state-change"
          >
            <YouTubeIcon />
          </a>
          <a
            href={SOCIAL_LINKS.spotify}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Priya Raagale on Spotify"
            className="text-gold-pale hover:text-gold-light transition-colors duration-state-change"
          >
            <SpotifyIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
