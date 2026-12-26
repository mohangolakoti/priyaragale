import { SOCIAL_LINKS } from "@/lib/config";

export type SponsorTier =
  | "title"
  | "associate"
  | "partner"
  | "supporting"
  | "content";

export interface SponsorEntry {
  name: string;
  logo: string;
  url?: string;
  tier: SponsorTier;
}

export const SPONSORS_COPY = {
  marqueeText: "SING * CONNECT * FEEL",
  eyebrow: "THE POWER BEHIND US",
  heading: "Our",
  headingAccent: "Sponsors",
  subtitle: "Their support makes this evening possible.",
  emptyMessage: "Sponsors announcing soon",
  ctaLabel: "Become a Sponsor",
  ctaNote: "Reach out on WhatsApp",
  ctaHref: SOCIAL_LINKS.whatsapp,
  tierLabels: {
    title: "TITLE SPONSOR",
    associate: "ASSOCIATE SPONSORS",
    partner: "PARTNERS",
    supporting: "SUPPORTING PARTNER",
    content: "CONTENT PARTNER",
  } satisfies Record<SponsorTier, string>,
} as const;

// TODO: Confirm exact sponsor names, tiers, and website URLs.
export const SPONSORS_LIST: SponsorEntry[] = [
  {
    name: "Delizoo",
    logo: "/images/Delizoo.webp",
    tier: "supporting",
  },
  {
    name: "Reelsoul",
    logo: "/images/reelsoul.webp",
    tier: "content",
  },
];
