import { resolveEffectiveTier } from './membership';

export const FEATURES = ['support_messages'] as const;

export type FeatureKey = (typeof FEATURES)[number];

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  support_messages: 'Razmena poruka',
};

export type FeatureTierRule = {
  tier: string;
  feature: string;
};

export type FeatureSubject = {
  tier: string;
  tierExpiresAt: Date | null;
};

export function isFeatureKey(value: unknown): value is FeatureKey {
  return (
    typeof value === 'string' &&
    (FEATURES as readonly string[]).includes(value)
  );
}

export function resolveFeatures(
  subject: FeatureSubject,
  tierRules: readonly FeatureTierRule[],
  grantedFeatures: readonly string[],
  now: Date = new Date()
): FeatureKey[] {
  const effectiveTier = resolveEffectiveTier(
    subject.tier,
    subject.tierExpiresAt,
    now
  );
  const allowed = new Set<string>(grantedFeatures);

  for (const rule of tierRules) {
    if (rule.tier === effectiveTier) {
      allowed.add(rule.feature);
    }
  }

  return FEATURES.filter((feature) => allowed.has(feature));
}

export type FeatureGrantDiff = {
  toAdd: FeatureKey[];
  toRemove: FeatureKey[];
};

export function diffFeatureGrants(
  current: readonly string[],
  next: readonly FeatureKey[]
): FeatureGrantDiff {
  const currentFeatures = current.filter(isFeatureKey);

  return {
    toAdd: next.filter((feature) => !currentFeatures.includes(feature)),
    toRemove: currentFeatures.filter((feature) => !next.includes(feature)),
  };
}
export type FeatureListResult =
  | { ok: true; value: FeatureKey[] }
  | { ok: false; error: string };

export function parseFeatureList(body: unknown): FeatureListResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const features = (body as Record<string, unknown>).features;

  if (!Array.isArray(features)) {
    return { ok: false, error: 'Invalid features' };
  }

  const selected = new Set<FeatureKey>();

  for (const feature of features) {
    if (!isFeatureKey(feature)) {
      return { ok: false, error: 'Invalid feature' };
    }
    selected.add(feature);
  }

  return {
    ok: true,
    value: FEATURES.filter((feature) => selected.has(feature)),
  };
}
