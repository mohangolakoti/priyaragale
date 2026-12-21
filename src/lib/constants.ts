import type { TicketTier } from "@/types/database";

export const EVENT_INFO = {
  titleTelugu: "ప్రియ రాగాలే",
  name: "Priya Raagale",
  subtitle: "A Jamming Session",
  fullTitle: "Priya Raagale – A Jamming Session",
  tagline: "Sing • Connect • Feel",
  description:
    "A musical evening filled with timeless melodies, good vibes and togetherness.",
  dates: "15 – 17 Jan 2027",
  location: process.env.NEXT_PUBLIC_EVENT_VENUE || "Kakinada",
  timing: process.env.NEXT_PUBLIC_EVENT_TIMING || "Gates open 5:30 PM",
  footerLine: "Together. Through Music.",
  serialPrefix: "PR2027-",
} as const;

export const SOCIAL_LINKS = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://chat.whatsapp.com/",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "https://youtube.com/",
  spotify: process.env.NEXT_PUBLIC_SPOTIFY_URL || "https://open.spotify.com/",
} as const;

export interface TierConfig {
  id: TicketTier;
  label: string;
  price: number; // INR — single source of truth on the server
  perk: string;
}

export const TIER_LIST: TierConfig[] = [
  {
    id: "Standard",
    label: "Standard",
    price: 299,
    perk: "General acoustic seating & event entry",
  },
  {
    id: "Premium",
    label: "Premium",
    price: 349,
    perk: "Preferred mid-hall seating & refreshments",
  },
  {
    id: "VIP",
    label: "VIP",
    price: 399,
    perk: "Front-row seating, meet & greet + song priority",
  },
];

export const TIER_PRICES: Record<TicketTier, number> = {
  Standard: 299,
  Premium: 349,
  VIP: 399,
};

export const GENDER_OPTIONS = [
  "Female",
  "Male",
  "Non-binary",
  "Prefer not to say",
] as const;

export const SINGER_INFO = {
  name: "Thanmayee Pingali",
  role: "Singer",
  bio: "With a voice that touches hearts and a presence that inspires, Thanmayee Pingali brings a perfect blend of classical charm and contemporary vibes.",
  photo: "/images/singer_thanmayee.jpg",
} as const;

export const TEAM_INFO = {
  headingLine1: "Team",
  headingLine2: "Priya Raagale",
  tagline: "Bringing music, people and passion together!",
  groupPhoto: "/images/team_group.jpg",
  groupPhotoAlt: "Team Priya Raagale organising committee group photo",
} as const;

export const HOME_COPY = {
  nav: [
    { label: "About", href: "/#about" },
    { label: "Singer", href: "/#singer" },
    { label: "Team", href: "/#team" },
  ],
  headerLogoSubtitle: "Jamming Session",
  headerCta: "Register",
  primaryCta: "Register Now",
  singerSectionTitle: "Our Singer",
  teamSectionTitle: "Our Organising Team",
  heroMicImage: "/images/hero_microphone.jpg",
  heroMicAlt: "Vintage metallic gold condenser microphone under warm stage lights",
} as const;

export const TEAM_MEMBERS = [
  {
    name: "Vishali Nalluri",
    initials: "VN",
    photo: "/images/avatar_vishali.jpg",
  },
  {
    name: "Kartheek Kinthada",
    initials: "KK",
    photo: "/images/avatar_kartheek.jpg",
  },
  {
    name: "Narendra Adabala",
    initials: "NA",
    photo: "/images/avatar_narendra.jpg",
  },
  {
    name: "Niharika Yemmireddy",
    initials: "NY",
    photo: "/images/avatar_niharika.jpg",
  },
] as const;

export const MAX_ATTENDEES_PER_ORDER = 10;

export function getTierPrice(tier: TicketTier): number {
  return TIER_PRICES[tier];
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAppUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return url.replace(/\/+$/, "");
}
