import type { TicketTier } from "@/types/database";

export type TierKey = "standard" | "premium" | "vip";

export interface TierPricing {
  price: number;
  pairPrice?: number;
}

/**
 * Single source of truth for ticket prices and platform fee (integer INR).
 */
export const tiers: Record<TierKey, TierPricing> = {
  standard: { price: 299 },
  premium: { price: 399, pairPrice: 699 },
  vip: { price: 499, pairPrice: 899 },
};

export const PLATFORM_FEE = 25;

export interface TierConfig {
  id: TicketTier;
  key: TierKey;
  label: string;
  price: number;
  pairPrice?: number;
  perk: string;
}

export const TIER_LIST: TierConfig[] = [
  {
    id: "Standard",
    key: "standard",
    label: "Standard",
    price: tiers.standard.price,
    perk: "General acoustic seating & event entry",
  },
  {
    id: "Premium",
    key: "premium",
    label: "Premium",
    price: tiers.premium.price,
    pairPrice: tiers.premium.pairPrice,
    perk: "Preferred mid-hall seating & refreshments",
  },
  {
    id: "VIP",
    key: "vip",
    label: "VIP",
    price: tiers.vip.price,
    pairPrice: tiers.vip.pairPrice,
    perk: "Front-row seating, meet & greet + song priority",
  },
];

export const TIER_PRICES: Record<TicketTier, number> = {
  Standard: tiers.standard.price,
  Premium: tiers.premium.price,
  VIP: tiers.vip.price,
};

export function getTierPrice(tier: TicketTier | TierKey): number {
  const key = tier.toLowerCase() as TierKey;
  return tiers[key].price;
}

export {
  EVENT_INFO,
  HOME_COPY,
  SOCIAL_LINKS,
  GENDER_OPTIONS,
  SINGER_INFO,
  TEAM_INFO,
  TEAM_MEMBERS,
  MAX_ATTENDEES_PER_ORDER,
  formatINR,
  getAppUrl,
} from "@/lib/constants";
