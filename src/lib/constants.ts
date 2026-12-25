export const EVENT_INFO = {
  titleTelugu: "ప్రియ రాగాలే",
  name: "Priya Raagaalee",
  subtitle: "A Jamming Session",
  fullTitle: "Priya Raagaalee - A Jamming Session",
  tagline: "Sing • Connect • Feel",
  description:
    "A musical evening filled with timeless melodies, good vibes and togetherness.",
  dates: "16 Jan 2027",
  location: process.env.NEXT_PUBLIC_EVENT_VENUE || "Kakinada",
  timing: process.env.NEXT_PUBLIC_EVENT_TIMING || "Gates open 5:30 PM",
  footerLine: "Together. Through Music.",
  serialPrefix: "PR2027-",
} as const;

export const SOCIAL_LINKS = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://chat.whatsapp.com/",
  whatsappGroup: process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL || "https://chat.whatsapp.com/",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/",
  singerInstagram: process.env.NEXT_PUBLIC_SINGER_INSTAGRAM_URL || "https://instagram.com/",
  email : process.env.NEXT_PUBLIC_EMAIL_URL || "mailto:priyaraagaalee@gmail.com",
  spotify: process.env.NEXT_PUBLIC_SPOTIFY_URL || "https://open.spotify.com/",
} as const;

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
  headingLine2: "Priya Raagaalee",
  tagline: "Bringing music, people and passion together!",
  groupPhoto: "/images/team_group.jpeg",
  groupPhotoAlt: "Team Priya Raagaalee organising committee group photo",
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
  heroMicImage: "/images/hero_microphone.png",
  heroMicAlt: "Vintage metallic gold condenser microphone under warm stage lights",
} as const;

export const TEAM_MEMBERS = [
  {
    name: "Vishali Nalluri",
    initials: "VN",
    photo: "/images/team_vishali.webp",
  },
  {
    name: "Kartheek Kinthada",
    initials: "KK",
    photo: "/images/team_kartheek.webp",
  },
  {
    name: "Narendra Adabala",
    initials: "NA",
    photo: "/images/team_narendra.webp",
  },
  {
    name: "Niharika Yemmireddy",
    initials: "NY",
    photo: "/images/team_niharika.webp",
  },
] as const;

export const MAX_ATTENDEES_PER_ORDER = 10;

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
