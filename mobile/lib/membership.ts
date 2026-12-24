export type MembershipTier = "free" | "premium" | "diamond";

export function parseMembershipTier(value: unknown): MembershipTier {
  return value === "premium" || value === "diamond" ? value : "free";
}
