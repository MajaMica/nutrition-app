import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGetAuth, apiPut } from "../lib/api";
import type { FeatureRule } from "../lib/features";
import {
  MEMBERSHIP_TIERS,
  TIER_LABELS,
  type MembershipTier,
} from "../lib/membership";

type FeaturesResponse = {
  features: FeatureRule[];
};

function sameTiers(
  left: MembershipTier[],
  right: MembershipTier[]
): boolean {
  return MEMBERSHIP_TIERS.every(
    (tier) => left.includes(tier) === right.includes(tier)
  );
}

export default function Features() {
  const [rules, setRules] = useState<FeatureRule[]>([]);
  const [drafts, setDrafts] = useState<Record<string, MembershipTier[]>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await apiGetAuth<FeaturesResponse>("/admin/features");
        if (cancelled) return;

        const nextDrafts: Record<string, MembershipTier[]> = {};
        for (const feature of data.features) {
          nextDrafts[feature.key] = feature.tiers;
        }

        setRules(data.features);
        setDrafts(nextDrafts);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Greška pri učitavanju");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  function toggleTier(key: string, tier: MembershipTier) {
    setDrafts((previous) => {
      const current = previous[key] ?? [];
      const next = current.includes(tier)
        ? current.filter((value) => value !== tier)
        : [...current, tier];

      return {
        ...previous,
        [key]: MEMBERSHIP_TIERS.filter((value) => next.includes(value)),
      };
    });
  }

  async function handleSave(feature: FeatureRule) {
    const tiers = drafts[feature.key] ?? [];
    setSavingKey(feature.key);
    setError("");

    try {
      const updated = await apiPut<FeatureRule>(
        `/admin/features/${feature.key}`,
        { tiers }
      );
      setRules((previous) =>
        previous.map((item) => (item.key === feature.key ? updated : item))
      );
      setDrafts((previous) => ({
        ...previous,
        [feature.key]: updated.tiers,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Čuvanje nije uspelo");
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Pristupi</h1>
          <p className="text-text-secondary text-sm mt-1">
            Nivoi članstva koji imaju pristup svakoj funkciji.
          </p>
        </div>
        <Link
          to="/"
          className="border border-border px-4 py-2 rounded-lg text-text-secondary hover:text-white text-sm"
        >
          Nazad
        </Link>
      </div>

      {loading && <p className="text-text-secondary">Učitavanje...</p>}
      {error && <p className="text-red-400 mb-4">{error}</p>}

      {!loading && rules.length === 0 && (
        <div className="bg-surface border border-border rounded-xl p-8 text-center">
          <p className="text-text-secondary">Nema definisanih pristupa.</p>
        </div>
      )}

      <div className="space-y-4">
        {rules.map((feature) => {
          const draft = drafts[feature.key] ?? [];
          const changed = !sameTiers(draft, feature.tiers);
          const saving = savingKey === feature.key;

          return (
            <div
              key={feature.key}
              className="bg-surface border border-border rounded-xl p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold">{feature.label}</h2>
                  <p className="text-text-secondary text-xs mt-1">
                    Čekiraj nivoe koji imaju pristup.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSave(feature)}
                  disabled={!changed || saving}
                  className="bg-primary text-background font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-40"
                >
                  {saving ? "Čuvanje..." : "Sačuvaj"}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {MEMBERSHIP_TIERS.map((tier) => {
                  const checked = draft.includes(tier);

                  return (
                    <label
                      key={tier}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer ${
                        checked
                          ? "border-primary/50 bg-primary/10 text-primary"
                          : "border-border text-text-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTier(feature.key, tier)}
                        className="h-4 w-4 accent-primary"
                      />
                      {TIER_LABELS[tier]}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
