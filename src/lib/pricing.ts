import { PLATFORM_FEE, tiers as TIER_CONFIG, type TierKey } from "@/lib/config";
import type { TicketTier } from "@/types/database";

export type Tier = TierKey | TicketTier;

export interface OrderLine {
  tier: TicketTier;
  count: number;
  amount: number;
}

export interface OrderCalculation {
  subtotal: number;
  discount: number;
  platformFee: number;
  total: number;
  lines: OrderLine[];
}

const TIER_ORDER: Array<{ key: TierKey; label: TicketTier }> = [
  { key: "standard", label: "Standard" },
  { key: "premium", label: "Premium" },
  { key: "vip", label: "VIP" },
];

export function calculateOrder(selectedTiers: Tier[]): OrderCalculation {
  const counts: Record<TierKey, number> = {
    standard: 0,
    premium: 0,
    vip: 0,
  };

  for (const tier of selectedTiers) {
    const key = tier.toLowerCase() as TierKey;
    if (key in counts) {
      counts[key] += 1;
    }
  }

  let subtotal = 0;
  let tierTotalSum = 0;
  const lines: OrderLine[] = [];

  for (const { key, label } of TIER_ORDER) {
    const count = counts[key];
    if (count === 0) continue;

    const config = TIER_CONFIG[key];
    const lineSubtotal = count * config.price;
    const pairs = config.pairPrice !== undefined ? Math.floor(count / 2) : 0;
    const tierTotal =
      config.pairPrice !== undefined
        ? pairs * config.pairPrice + (count % 2) * config.price
        : lineSubtotal;

    subtotal += lineSubtotal;
    tierTotalSum += tierTotal;
    lines.push({
      tier: label,
      count,
      amount: lineSubtotal,
    });
  }

  const discount = subtotal - tierTotalSum;
  const platformFee = lines.length > 0 ? PLATFORM_FEE : 0;
  const total = tierTotalSum + platformFee;

  return {
    subtotal,
    discount,
    platformFee,
    total,
    lines,
  };
}
