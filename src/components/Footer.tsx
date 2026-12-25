import Image from "next/image";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { FOOTER_CONTENT } from "@/config/content";
import { InstagramIcon } from "@/components/SocialIcons";

export function Footer() {
  const socialItems = [
    {
      key: "instagram",
      label: "Instagram",
      href: FOOTER_CONTENT.socials.instagram,
      external: true,
      icon: <InstagramIcon className="w-4 h-4" />,
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      href: FOOTER_CONTENT.socials.whatsapp,
      external: true,
      icon: <MessageCircle className="w-4 h-4" aria-hidden="true" />,
    },
    {
      key: "email",
      label: "Email",
      href: FOOTER_CONTENT.socials.email,
      external: false,
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="w-full bg-midnight border-t border-amber/20 py-gutter-xl lg:py-10 px-5 md:px-10 lg:px-20">
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Top Row: Centered & stacked on mobile, single row on desktop */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-gutter-md lg:gap-gutter-lg text-center lg:text-left">
          {/* Brand: Circular Logo + Name + Tagline */}
          <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
            <div className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-full overflow-hidden border border-amber/60 shrink-0">
              <Image
                src={FOOTER_CONTENT.logoSrc}
                alt={FOOTER_CONTENT.logoAlt}
                fill
                sizes="44px"
                className="object-cover scale-[1.14]"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-headline text-title-lg text-ivory leading-tight">
                {FOOTER_CONTENT.brandName}
              </span>
              <span className="font-body text-label-sm lg:text-body-md text-ivory/70">
                {FOOTER_CONTENT.tagline}
              </span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-gutter-md lg:gap-gutter-lg"
          >
            {FOOTER_CONTENT.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-label text-label-lg text-ivory/85 hover:text-amber transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber rounded-sm"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: 3 Round Amber-Outlined Contact Icons Only (Instagram, WhatsApp, Email) */}
          {socialItems.length > 0 && (
            <div className="flex items-center gap-gutter-sm">
              {socialItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  aria-label={item.label}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 lg:w-10 lg:h-10 rounded-full border border-amber/40 bg-ivory/[0.06] text-amber hover:bg-amber hover:text-midnight flex items-center justify-center transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Copyright Row */}
        <div className="border-t border-amber/15 pt-gutter-sm lg:pt-gutter-md flex flex-col lg:flex-row items-center justify-between gap-1 text-center lg:text-left">
          <p className="font-label text-label-sm text-ivory/70">
            {FOOTER_CONTENT.copyright}
          </p>
          <p className="font-label text-label-sm text-ivory/70">
            {FOOTER_CONTENT.eventMeta}
          </p>
        </div>
      </div>
    </footer>
  );
}
