import type { MembershipTier } from "./membership";

export type FeatureRule = {
  key: string;
  label: string;
  tiers: MembershipTier[];
};
