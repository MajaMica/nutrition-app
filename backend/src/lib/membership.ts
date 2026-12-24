export const MEMBERSHIP_TIERS = ['free', 'premium', 'diamond'] as const;
export const MEMBERSHIP_SOURCES = ['free', 'manual', 'beta', 'stripe'] as const;

export type MembershipTier = (typeof MEMBERSHIP_TIERS)[number];
export type MembershipSource = (typeof MEMBERSHIP_SOURCES)[number];

export type MembershipUpdate = {
  tier: MembershipTier;
  tierSource: MembershipSource;
  tierExpiresAt: Date | null;
  reason: string | null;
};

export type MembershipUpdateResult =
  | { ok: true; value: MembershipUpdate }
  | { ok: false; error: string };

const MAX_REASON_LENGTH = 500;

export function parseMembershipUpdate(body: unknown): MembershipUpdateResult {
  if (!isRecord(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const tierValue = body.tier;
  if (!isTier(tierValue)) {
    return { ok: false, error: 'Invalid tier' };
  }
  const tier = tierValue;

  const sourceValue = body.tierSource;
  let tierSource: MembershipSource;
  if (sourceValue === undefined) {
    tierSource = tier === 'free' ? 'free' : 'manual';
  } else if (isSource(sourceValue)) {
    tierSource = sourceValue;
  } else {
    return { ok: false, error: 'Invalid tier source' };
  }

  if (tier === 'free' && tierSource !== 'free') {
    return { ok: false, error: 'Free tier cannot have a grant source' };
  }

  if (tier !== 'free' && tierSource === 'free') {
    return { ok: false, error: 'Granted tier requires a source' };
  }

  let tierExpiresAt: Date | null = null;
  const expiresValue = body.tierExpiresAt;
  if (expiresValue !== undefined && expiresValue !== null) {
    if (typeof expiresValue !== 'string') {
      return { ok: false, error: 'Invalid expiration date' };
    }
    if (tier === 'free') {
      return { ok: false, error: 'Free tier cannot expire' };
    }
    const parsedDate = new Date(expiresValue);
    if (Number.isNaN(parsedDate.getTime())) {
      return { ok: false, error: 'Invalid expiration date' };
    }
    tierExpiresAt = parsedDate;
  }

  let reason: string | null = null;
  const reasonValue = body.reason;
  if (reasonValue !== undefined && reasonValue !== null) {
    if (typeof reasonValue !== 'string') {
      return { ok: false, error: 'Invalid reason' };
    }
    const trimmed = reasonValue.trim();
    if (trimmed.length > MAX_REASON_LENGTH) {
      return { ok: false, error: 'Reason is too long' };
    }
    reason = trimmed.length > 0 ? trimmed : null;
  }

  return {
    ok: true,
    value: { tier, tierSource, tierExpiresAt, reason },
  };
}

export function parseMembershipTierList(value: unknown): MembershipTier[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const selected = new Set<MembershipTier>();

  for (const item of value) {
    if (!isTier(item)) {
      return null;
    }
    selected.add(item);
  }

  return MEMBERSHIP_TIERS.filter((tier) => selected.has(tier));
}

export function resolveEffectiveTier(
  tier: string,
  tierExpiresAt: Date | null,
  now: Date = new Date()
): MembershipTier {
  if (!isTier(tier) || tier === 'free') {
    return 'free';
  }

  if (tierExpiresAt && tierExpiresAt <= now) {
    return 'free';
  }

  return tier;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTier(value: unknown): value is MembershipTier {
  return (
    typeof value === 'string' &&
    (MEMBERSHIP_TIERS as readonly string[]).includes(value)
  );
}

function isSource(value: unknown): value is MembershipSource {
  return (
    typeof value === 'string' &&
    (MEMBERSHIP_SOURCES as readonly string[]).includes(value)
  );
}
