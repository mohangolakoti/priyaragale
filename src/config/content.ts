import {
  EVENT_INFO,
  PLATFORM_FEE,
  SINGER_INFO,
  SOCIAL_LINKS,
  TEAM_INFO,
  TEAM_MEMBERS,
  TIER_LIST,
  formatINR,
  tiers,
} from "@/lib/config";

export interface NavItem {
  label: string;
  href: string;
}

export interface HeroInfoItem {
  icon: "calendar" | "location" | "clock";
  label: string;
}

export interface SponsorItem {
  name: string;
  tier: "Title" | "Gold" | "Community";
  tagline?: string;
  href?: string;
  logo?: string;
}

export const LANDING_NAV: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Singer", href: "#singer" },
  { label: "Tickets", href: "#tickets" },
  { label: "Team", href: "#team" },
  { label: "Sponsors", href: "#sponsors" },
  { label: "Venue", href: "#venue" },
];

export const LANDING_EVENT = {
  ...EVENT_INFO,
  wordmark: EVENT_INFO.name,
  wordmarkSubtitle: "JAMMING SESSION",
  displayDate: EVENT_INFO.dates,
  displayTime: "Evenings",
  countdownTargetIso: "2027-01-16T18:00:00+05:30",
  countdownEndedLabel: "Happening now",
} as const;

export const HERO_CONTENT = {
  eyebrow: "LIVE JAMMING SESSION",
  headingLine1: "Sing. Connect.",
  headingAccent: "Feel.",
  description: EVENT_INFO.description,
  logoSrc: "/images/hero-logo.webp",
  logoAlt: "Priya Raagaalee - A Jamming Session official circular emblem",
  primaryCta: { label: "Get Tickets", href: "#tickets" },
  secondaryCta: { label: "View Venue", href: "#venue" },
  scrollLabel: "Scroll",
  infoItems: [
    { icon: "calendar", label: LANDING_EVENT.displayDate },
    { icon: "location", label: EVENT_INFO.location },
    { icon: "clock", label: LANDING_EVENT.displayTime },
  ] satisfies HeroInfoItem[],
} as const;

export const MARQUEE_ITEMS = [
  "Sing • Connect • Feel",
  "Live Jamming Session",
  "16 Jan 2027",
  EVENT_INFO.location,
  SINGER_INFO.name,
  "Timeless Melodies",
] as const;

export const SINGER_SECTION_CONTENT = {
  eyebrow: "THE VOICE",
  headingPrefix: "Meet",
  headingAccent: "Thanmayee",
  headingSuffix: "Pingali",
  watermark: "VOICE",
  badgeLabel: "Live Vocals",
  photo: "/images/singer.webp",
  photoAlt: "Thanmayee Pingali, featured vocalist for Priya Raagaalee",
  name: SINGER_INFO.name,
  role: SINGER_INFO.role,
  bio: SINGER_INFO.bio,
  chips: [
    { icon: "piano" as const, label: "Live Band" },
    { icon: "wave" as const, label: "Jamming" },
    { icon: "queue" as const, label: "Song Requests" },
  ],
  ctaLabel: "Follow",
  ctaHref: SOCIAL_LINKS.singerInstagram,
} as const;

const TIER_PERKS: Record<"standard" | "premium" | "vip", string[]> = {
  standard: [
    "Entry and standard zone access",
    "Complimentary beverages",
    "Wrist bands",
  ],
  premium: [
    "Prime center zone seating",
    "Complimentary beverages",
    "Wrist bands",
  ],
  vip: [
    "Front stage lounge seating",
    "Complimentary reel",
    "Complimentary beverages",
    "Wrist bands",
  ],
};

export const TICKETS_CONTENT = {
  eyebrow: "TICKETS",
  heading: "Choose Your",
  headingAccent: "Experience",
  subtitle: "Any 2 Premium or VIP tickets get a pair price.",
  platformFeeNote: `A fixed platform fee of ${formatINR(PLATFORM_FEE)} applies once per order`,
  tiers: TIER_LIST.map((tier) => ({
    ...tier,
    priceFormatted: formatINR(tier.price),
    pairPriceFormatted: tier.pairPrice ? formatINR(tier.pairPrice) : undefined,
    pairSavingsFormatted: tier.pairPrice
      ? formatINR(tier.price * 2 - tier.pairPrice)
      : undefined,
    perks: TIER_PERKS[tier.key],
    registerHref: `/register?tier=${tier.key}`,
    badge:
      tier.key === "premium"
        ? "Most Popular"
        : tier.key === "vip"
          ? "Best Value"
          : undefined,
  })),
  rawTiers: tiers,
  platformFee: PLATFORM_FEE,
} as const;

export const VENUE_CONTENT = {
  eyebrow: "FIND US",
  heading: "The",
  headingAccent: "Venue",
  name: `${EVENT_INFO.location} Concert Venue`,
  address: `Main Road, Cultural District, ${EVENT_INFO.location}, Andhra Pradesh 533001`,
  dateLabel: "Event Date",
  dateValue: LANDING_EVENT.displayDate,
  timeBadge: "6:00 PM Onwards",
  directionsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    EVENT_INFO.location
  )}`,
  highlights: [
    "Parking available",
    "Gates open 30 minutes before",
    "Carry your ticket QR and a valid ID",
  ],
} as const;

export const SPONSORS_CONTENT = {
  eyebrow: "PARTNERS",
  heading: "Our",
  headingAccent: "Sponsors",
  items: [] as SponsorItem[],
} as const;

export const FINAL_CTA_CONTENT = {
  heading: "Be part of the",
  headingAccent: "music.",
  ctaLabel: "Get Tickets",
  ctaHref: "#tickets",
} as const;

export const LANDING_LINKS = {
  register: "/register",
  ...SOCIAL_LINKS,
} as const;

// TODO: Set NEXT_PUBLIC_INSTAGRAM_URL, NEXT_PUBLIC_WHATSAPP_URL, and NEXT_PUBLIC_CONTACT_EMAIL in env.
export const FOOTER_CONTENT = {
  logoSrc: "/images/hero-logo.webp",
  logoAlt: "Priya Raagaalee logo",
  brandName: EVENT_INFO.name,
  tagline: EVENT_INFO.footerLine,
  copyright: `© 2027 ${EVENT_INFO.fullTitle}. All rights reserved.`,
  eventMeta: `${EVENT_INFO.dates} • ${EVENT_INFO.location}`,
  nav: [
    { label: "Singer", href: "#singer" },
    { label: "Tickets", href: "#tickets" },
    { label: "Team", href: "#team" },
    { label: "Sponsors", href: "#sponsors" },
    { label: "Venue", href: "#venue" },
  ],
  socials: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || SOCIAL_LINKS.instagram,
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || SOCIAL_LINKS.whatsapp,
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL
      ? `mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`
      : SOCIAL_LINKS.email,
  },
} as const;

export { SINGER_INFO, TEAM_INFO, TEAM_MEMBERS, SOCIAL_LINKS };
