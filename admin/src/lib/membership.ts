export type MembershipTier = "free" | "premium" | "diamond";
export type MembershipSource = "free" | "manual" | "beta" | "stripe";

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  "free",
  "premium",
  "diamond",
];

export const TIER_LABELS: Record<MembershipTier, string> = {
  free: "Free",
  premium: "Premium",
  diamond: "Diamond",
};
