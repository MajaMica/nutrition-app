import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiGetAuth, apiPut } from "../lib/api";

type MembershipTier = "free" | "premium" | "diamond";
type MembershipSource = "free" | "manual" | "beta" | "stripe";

type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  tier: MembershipTier;
  tierSource: MembershipSource;
  tierExpiresAt: string | null;
  createdAt: string;
};

type UsersResponse = {
  users: AdminUser[];
  total: number;
  take: number;
  skip: number;
};

const TIERS: MembershipTier[] = ["free", "premium", "diamond"];
const PAID_SOURCES: MembershipSource[] = ["manual", "beta", "stripe"];
const PAGE_SIZE = 50;

const TIER_LABELS: Record<MembershipTier, string> = {
  free: "Free",
  premium: "Premium",
  diamond: "Diamond",
};

const SOURCE_LABELS: Record<MembershipSource, string> = {
  free: "Bez članstva",
  manual: "Ručno dodato",
  beta: "Beta",
  stripe: "Stripe",
};

const TIER_BADGES: Record<MembershipTier, string> = {
  free: "border border-border text-text-secondary",
  premium: "border border-primary/40 bg-primary/10 text-primary",
  diamond: "border border-violet-400/40 bg-violet-400/10 text-violet-300",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("sr-RS");
}

export default function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminUser | null>(null);

  const fetchUsers = useCallback(async (query: string, offset: number) => {
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });
    if (query) params.set("search", query);
    return apiGetAuth<UsersResponse>(`/admin/users?${params.toString()}`);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const query = search.trim();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const data = await fetchUsers(query, 0);
        if (cancelled) return;
        setUsers(data.users);
        setTotal(data.total);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Greška pri učitavanju");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, fetchUsers]);

  async function handleLoadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const data = await fetchUsers(search.trim(), users.length);
      setUsers((prev) => [...prev, ...data.users]);
      setTotal(data.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Greška pri učitavanju");
    } finally {
      setLoadingMore(false);
    }
  }

  function handleSaved(updated: AdminUser) {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    setEditing(null);
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Korisnici</h1>
          <p className="text-text-secondary text-sm mt-1">
            {total} {total === 1 ? "nalog" : "naloga"}
          </p>
        </div>
        <Link
          to="/"
          className="border border-border px-4 py-2 rounded-lg text-text-secondary hover:text-white text-sm"
        >
          Nazad
        </Link>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Pretraži po mejlu ili imenu..."
        aria-label="Pretraga korisnika"
        className="w-full mb-6 bg-surface border border-border rounded-lg px-4 py-3 text-white outline-none focus:border-primary"
      />

      {loading && <p className="text-text-secondary">Učitavanje...</p>}
      {error && <p className="text-red-400 mb-4">{error}</p>}

      {!loading && users.length === 0 && (
        <div className="bg-surface border border-border rounded-xl p-8 md:p-12 text-center">
          <p className="text-text-secondary">
            {search.trim()
              ? "Nema rezultata za tu pretragu."
              : "Još nema korisnika."}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-surface border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold break-all">{u.email}</h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${TIER_BADGES[u.tier]}`}
                >
                  {TIER_LABELS[u.tier]}
                </span>
              </div>
              <p className="text-text-secondary text-sm mt-1">
                {u.name || "Bez imena"} · {SOURCE_LABELS[u.tierSource]}
                {u.tierExpiresAt && ` do ${formatDate(u.tierExpiresAt)}`}
              </p>
            </div>
            <button
              onClick={() => setEditing(u)}
              className="border border-border px-4 py-2 rounded-lg text-sm hover:border-primary whitespace-nowrap"
            >
              Članstvo
            </button>
          </div>
        ))}
      </div>

      {!loading && users.length < total && (
        <button
          onClick={handleLoadMore}
          disabled={loadingMore}
          className="mt-4 w-full border border-border rounded-lg py-3 text-text-secondary hover:text-white text-sm disabled:opacity-50"
        >
          {loadingMore ? "Učitavanje..." : `Učitaj još (${total - users.length})`}
        </button>
      )}

      {editing && (
        <MembershipDialog
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

type MembershipDialogProps = {
  user: AdminUser;
  onClose: () => void;
  onSaved: (user: AdminUser) => void;
};

function MembershipDialog({ user, onClose, onSaved }: MembershipDialogProps) {
  const [tier, setTier] = useState<MembershipTier>(user.tier);
  const [source, setSource] = useState<MembershipSource>(
    user.tierSource === "free" ? "manual" : user.tierSource
  );
  const [expires, setExpires] = useState(
    user.tierExpiresAt ? user.tierExpiresAt.slice(0, 10) : ""
  );
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const updated = await apiPut<AdminUser>(
        `/admin/users/${user.id}/membership`,
        {
          tier,
          tierSource: tier === "free" ? "free" : source,
          tierExpiresAt:
            tier === "free" || !expires ? null : `${expires}T23:59:59.999Z`,
          reason: reason.trim() || null,
        }
      );
      onSaved(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Čuvanje nije uspelo");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Članstvo korisnika"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-surface border border-border rounded-2xl p-6"
      >
        <h2 className="text-lg font-bold break-all">{user.email}</h2>
        <p className="text-text-secondary text-sm mt-1 mb-5">
          Trenutno: {TIER_LABELS[user.tier]} · {SOURCE_LABELS[user.tierSource]}
        </p>

        <div className="space-y-4">
          <label className="block">
            <span className="block text-sm text-text-secondary mb-1.5">
              Nivo
            </span>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as MembershipTier)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white outline-none focus:border-primary"
            >
              {TIERS.map((value) => (
                <option key={value} value={value}>
                  {TIER_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-sm text-text-secondary mb-1.5">
              Izvor
            </span>
            <select
              value={tier === "free" ? "free" : source}
              disabled={tier === "free"}
              onChange={(e) =>
                setSource(e.target.value as MembershipSource)
              }
              className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white outline-none focus:border-primary disabled:opacity-50"
            >
              {tier === "free" ? (
                <option value="free">{SOURCE_LABELS.free}</option>
              ) : (
                PAID_SOURCES.map((value) => (
                  <option key={value} value={value}>
                    {SOURCE_LABELS[value]}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="block">
            <span className="block text-sm text-text-secondary mb-1.5">
              Važi do (opciono)
            </span>
            <input
              type="date"
              value={tier === "free" ? "" : expires}
              disabled={tier === "free"}
              onChange={(e) => setExpires(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white outline-none focus:border-primary disabled:opacity-50 [color-scheme:dark]"
            />
          </label>

          <label className="block">
            <span className="block text-sm text-text-secondary mb-1.5">
              Razlog (opciono)
            </span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              maxLength={500}
              className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-white outline-none focus:border-primary resize-none"
            />
          </label>
        </div>

        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-border rounded-lg py-2.5 text-sm"
          >
            Otkaži
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-primary text-background font-bold rounded-lg py-2.5 text-sm disabled:opacity-50"
          >
            {saving ? "Čuvanje..." : "Sačuvaj"}
          </button>
        </div>
      </form>
    </div>
  );
}
