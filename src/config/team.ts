export interface TeamMember {
  name: string;
  role: string;
  image: string;
  alt: string;
}

export const TEAM_SECTION_COPY = {
  eyebrow: "THE PEOPLE BEHIND THE MUSIC",
  heading: "Our",
  headingAccent: "Organising Team",
  tagline: "Bringing music, people and passion together!",
  groupPhoto: "/images/team.webp",
  groupPhotoAlt: "Priya Raagaalee Organising Team group photo",
  groupBadge: "Team Priya Raagaalee",
} as const;

// TODO: Replace placeholder "Organiser" roles with each member's actual role.
export const TEAM_MEMBERS_DATA: TeamMember[] = [
  {
    name: "Vishali Nalluri",
    role: "Organiser",
    image: "/images/vishali.webp",
    alt: "Vishali Nalluri, Organising Team",
  },
  {
    name: "Kartheek Kinthada",
    role: "Organiser",
    image: "/images/kartheek.webp",
    alt: "Kartheek Kinthada, Organising Team",
  },
  {
    name: "Narendra Adabala",
    role: "Organiser",
    image: "/images/Narendra.webp",
    alt: "Narendra Adabala, Organising Team",
  },
  {
    name: "Niharika Yemmireddy",
    role: "Organiser",
    image: "/images/niharika.webp",
    alt: "Niharika Yemmireddy, Organising Team",
  },
];
