import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { Link } from "react-router-dom";
import { apiGetAuth, apiPost, apiPut } from "../lib/api";

type ConsultationChannel = "chat" | "whatsapp" | "viber" | "meet";
type ConsultationStatus =
  | "pending"
  | "active"
  | "scheduled"
  | "completed"
  | "cancelled";

type ConsultationUser = {
  id: string;
  email: string;
  name: string | null;
};

type AdminConsultation = {
  id: string;
  userId: string;
  channel: ConsultationChannel;
  status: ConsultationStatus;
  paymentStatus: string;
  paymentProvider: string | null;
  paidAt: string | null;
  amountCents: number;
  currency: string;
  userMessageCount: number;
  contactPhone: string | null;
  proposedAt: string | null;
  scheduledAt: string | null;
  meetingLink: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: ConsultationUser;
};

type ConsultationMessage = {
  id: string;
  senderId: string;
  senderRole: "user" | "admin";
  body: string;
  createdAt: string;
};

type ConsultationsResponse = {
  consultations: AdminConsultation[];
  hasMore: boolean;
};

type ConsultationDetailResponse = {
  consultation: AdminConsultation;
  messages: ConsultationMessage[];
};

type StatusFilter = "all" | ConsultationStatus;

const CHANNEL_LABELS: Record<ConsultationChannel, string> = {
  chat: "Chat",
  whatsapp: "WhatsApp",
  viber: "Viber",
  meet: "Google Meet",
};

const STATUS_LABELS: Record<ConsultationStatus, string> = {
  pending: "Čeka",
  active: "Aktivna",
  scheduled: "Zakazana",
  completed: "Završena",
  cancelled: "Otkazana",
};

const STATUS_BADGES: Record<ConsultationStatus, string> = {
  pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  active: "border-primary/40 bg-primary/10 text-primary",
  scheduled: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  completed: "border-border text-text-secondary",
  cancelled: "border-red-500/40 bg-red-500/10 text-red-400",
};

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Sve" },
  { id: "pending", label: "Na čekanju" },
  { id: "active", label: "Aktivne" },
  { id: "scheduled", label: "Zakazani pozivi" },
  { id: "completed", label: "Završene" },
  { id: "cancelled", label: "Otkazane" },
];

const LIST_POLL_MS = 10_000;
const DETAIL_POLL_MS = 3_000;
const MESSAGE_MAX_LENGTH = 2000;
const CHAT_MESSAGE_LIMIT = 15;

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDateTimeLocalValue(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function moneyLabel(amountCents: number, currency: string) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency,
  }).format(amountCents / 100);
}

function phoneDigits(value: string) {
  return value.replace(/\D/g, "");
}

function mergeMessages(
  current: ConsultationMessage[],
  incoming: ConsultationMessage[]
): ConsultationMessage[] {
  const byId = new Map<string, ConsultationMessage>();

  for (const message of [...current, ...incoming]) {
    byId.set(message.id, message);
  }

  return [...byId.values()].sort((left, right) => {
    const difference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();

    return difference !== 0 ? difference : left.id.localeCompare(right.id);
  });
}

function consultationTimeLabel(consultation: AdminConsultation) {
  if (consultation.channel !== "chat") {
    if (consultation.status === "scheduled" && consultation.scheduledAt) {
      return `Termin: ${formatDateTime(consultation.scheduledAt)}`;
    }

    if (consultation.proposedAt) {
      return `Predlog: ${formatDateTime(consultation.proposedAt)}`;
    }
  }

  return formatDateTime(consultation.createdAt);
}

export default function Consultations() {
  const [consultations, setConsultations] = useState<AdminConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    async function load() {
      if (inFlight) return;
      inFlight = true;

      try {
        const data = await apiGetAuth<ConsultationsResponse>(
          "/admin/consultations?limit=100"
        );
        if (cancelled) return;
        setConsultations(data.consultations);
        setError("");
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Greška pri učitavanju"
          );
        }
      } finally {
        inFlight = false;
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(load, LIST_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const handleUpdated = useCallback((updated: AdminConsultation) => {
    setConsultations((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item))
    );
  }, []);

  const query = search.trim().toLowerCase();
  const visible = consultations.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }

    if (!query) return true;

    return (
      item.user.email.toLowerCase().includes(query) ||
      (item.user.name ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Konsultacije</h1>
          <p className="text-text-secondary text-sm mt-1">
            Plaćene chat konsultacije i zakazani pozivi.
          </p>
        </div>
        <Link
          to="/"
          className="border border-border px-4 py-2 rounded-lg text-text-secondary hover:text-white text-sm"
        >
          Nazad
        </Link>
      </div>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      <div className="grid gap-4 md:grid-cols-[340px_minmax(0,1fr)]">
        <div
          className={`${
            selectedId ? "hidden md:flex" : "flex"
          } flex-col bg-surface border border-border rounded-2xl overflow-hidden`}
        >
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-bold text-sm">Zahtevi</h2>
          </div>

          <div className="p-3 border-b border-border space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.id;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setStatusFilter(filter.id)}
                    className={`rounded-full border px-3 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      active
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border text-text-secondary hover:text-white"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pretraži po mejlu ili imenu..."
              aria-label="Pretraga konsultacija"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-primary"
            />
          </div>

          <div className="flex-1 overflow-y-auto max-h-[62vh]">
            {loading && (
              <p className="p-4 text-text-secondary text-sm">Učitavanje...</p>
            )}

            {!loading && visible.length === 0 && (
              <p className="p-4 text-text-secondary text-sm">
                {search.trim()
                  ? "Nema rezultata za tu pretragu."
                  : "Nema konsultacija."}
              </p>
            )}

            {visible.map((item) => {
              const selected = item.id === selectedId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left px-4 py-3 border-b border-border last:border-b-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                    selected ? "bg-primary/10" : "hover:bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium break-all">
                        {item.user.email}
                      </p>
                      <p className="text-text-secondary text-xs mt-0.5">
                        {item.user.name || "Bez imena"}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${STATUS_BADGES[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <p className="text-text-secondary text-xs mt-2">
                    {CHANNEL_LABELS[item.channel]} ·{" "}
                    {consultationTimeLabel(item)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`${
            selectedId ? "flex" : "hidden md:flex"
          } flex-col bg-surface border border-border rounded-2xl overflow-hidden min-h-[420px]`}
        >
          {selectedId ? (
            <ConsultationDetail
              key={selectedId}
              consultationId={selectedId}
              onUpdated={handleUpdated}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <p className="text-text-secondary text-sm">
                Izaberi konsultaciju sa liste.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConsultationDetail({
  consultationId,
  onUpdated,
  onBack,
}: {
  consultationId: string;
  onUpdated: (consultation: AdminConsultation) => void;
  onBack: () => void;
}) {
  const [consultation, setConsultation] =
    useState<AdminConsultation | null>(null);
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [sendError, setSendError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [scrollTicket, setScrollTicket] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    async function load() {
      if (inFlight) return;
      inFlight = true;

      try {
        const data = await apiGetAuth<ConsultationDetailResponse>(
          `/admin/consultations/${consultationId}`
        );
        if (cancelled) return;

        const node = listRef.current;
        const shouldScroll =
          !node ||
          node.scrollHeight - node.scrollTop - node.clientHeight < 120;

        setConsultation(data.consultation);
        setMessages((previous) => mergeMessages(previous, data.messages));
        setError("");
        onUpdated(data.consultation);

        if (shouldScroll) setScrollTicket((value) => value + 1);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Greška pri učitavanju"
          );
        }
      } finally {
        inFlight = false;
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(load, DETAIL_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [consultationId, onUpdated]);

  useEffect(() => {
    const node = listRef.current;
    if (!node || scrollTicket === 0) return;
    node.scrollTop = node.scrollHeight;
  }, [scrollTicket]);

  async function runAction(request: () => Promise<AdminConsultation>) {
    if (busy) return;

    setBusy(true);
    setActionError("");

    try {
      const updated = await request();
      setConsultation(updated);
      onUpdated(updated);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Akcija nije uspela");
    } finally {
      setBusy(false);
    }
  }

  function handleAccept() {
    if (!consultation) return;

    void runAction(() =>
      apiPost<AdminConsultation>(
        `/admin/consultations/${consultation.id}/accept`,
        {}
      )
    );
  }

  function handleClose() {
    if (!consultation) return;

    if (!window.confirm("Završiti konsultaciju?")) return;

    void runAction(() =>
      apiPost<AdminConsultation>(
        `/admin/consultations/${consultation.id}/close`,
        {}
      )
    );
  }

  function handleComplete() {
    if (!consultation) return;

    if (!window.confirm("Označiti poziv kao završen?")) return;

    void runAction(() =>
      apiPost<AdminConsultation>(
        `/admin/consultations/${consultation.id}/complete`,
        {}
      )
    );
  }

  function handleCancel() {
    if (!consultation) return;

    if (!window.confirm("Otkazati konsultaciju?")) return;

    void runAction(() =>
      apiPost<AdminConsultation>(
        `/admin/consultations/${consultation.id}/cancel`,
        {}
      )
    );
  }

  function handleSchedule(scheduledAt: string, meetingLink: string | null) {
    if (!consultation || busy) return;

    void runAction(() =>
      apiPut<AdminConsultation>(
        `/admin/consultations/${consultation.id}/schedule`,
        {
          scheduledAt,
          ...(meetingLink ? { meetingLink } : {}),
        }
      )
    );
  }

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!consultation || sending) return;

    const body = draft.trim();

    if (!body) return;

    setSending(true);
    setSendError("");

    try {
      const message = await apiPost<ConsultationMessage>(
        `/admin/consultations/${consultation.id}/messages`,
        { body }
      );
      setMessages((previous) => mergeMessages(previous, [message]));
      setDraft("");
      setScrollTicket((value) => value + 1);
    } catch (e) {
      setSendError(
        e instanceof Error ? e.message : "Poruka nije poslata"
      );
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  if (!consultation) {
    return (
      <>
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <button
            type="button"
            onClick={onBack}
            aria-label="Nazad na konsultacije"
            className="md:hidden w-9 h-9 -ml-2 flex items-center justify-center rounded-lg text-text-secondary hover:text-white"
          >
            ←
          </button>
          <div className="min-w-0">
            <p className="font-bold text-sm">Konsultacija</p>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          {loading ? (
            <p className="text-text-secondary text-sm">Učitavanje...</p>
          ) : (
            <p className="text-red-400 text-sm">
              {error || "Konsultacija nije pronađena."}
            </p>
          )}
        </div>
      </>
    );
  }

  const remaining = Math.max(
    0,
    CHAT_MESSAGE_LIMIT - consultation.userMessageCount
  );

  return (
    <>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <button
          type="button"
          onClick={onBack}
          aria-label="Nazad na konsultacije"
          className="md:hidden w-9 h-9 -ml-2 flex items-center justify-center rounded-lg text-text-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          ←
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sm break-all">
            {consultation.user.email}
          </p>
          <p className="text-text-secondary text-xs">
            {consultation.user.name || "Bez imena"}
          </p>
        </div>
        <span
          className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 ${STATUS_BADGES[consultation.status]}`}
        >
          {STATUS_LABELS[consultation.status]}
        </span>
      </div>

      <div className="px-4 pt-4 pb-2 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
        <span className="border border-border rounded-full px-2 py-0.5">
          {CHANNEL_LABELS[consultation.channel]}
        </span>
        <span>
          {moneyLabel(consultation.amountCents, consultation.currency)} ·{" "}
          {consultation.paymentProvider === "mock"
            ? "simulirano plaćanje"
            : consultation.paymentProvider || "nepoznato plaćanje"}
        </span>
      </div>

      {actionError && (
        <p className="px-4 pt-2 text-red-400 text-sm">{actionError}</p>
      )}

      {consultation.channel === "chat" ? (
        <ChatConsultation
          consultation={consultation}
          messages={messages}
          remaining={remaining}
          draft={draft}
          sending={sending}
          sendError={sendError}
          busy={busy}
          listRef={listRef}
          onDraftChange={setDraft}
          onKeyDown={handleKeyDown}
          onSend={handleSendMessage}
          onAccept={handleAccept}
          onClose={handleClose}
          onCancel={handleCancel}
        />
      ) : (
        <CallConsultation
          consultation={consultation}
          busy={busy}
          onSchedule={handleSchedule}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
      )}
    </>
  );
}

function ChatConsultation({
  consultation,
  messages,
  remaining,
  draft,
  sending,
  sendError,
  busy,
  listRef,
  onDraftChange,
  onKeyDown,
  onSend,
  onAccept,
  onClose,
  onCancel,
}: {
  consultation: AdminConsultation;
  messages: ConsultationMessage[];
  remaining: number;
  draft: string;
  sending: boolean;
  sendError: string;
  busy: boolean;
  listRef: RefObject<HTMLDivElement | null>;
  onDraftChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: (event: FormEvent<HTMLFormElement>) => void;
  onAccept: () => void;
  onClose: () => void;
  onCancel: () => void;
}) {
  const active = consultation.status === "active";
  const pending = consultation.status === "pending";

  return (
    <>
      <div className="px-4 pt-4 pb-3">
        {pending && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-text-secondary text-sm flex-1 min-w-[220px]">
              Korisnik čeka da prihvatiš chat konsultaciju.
            </p>
            <button
              type="button"
              onClick={onAccept}
              disabled={busy}
              className="bg-primary text-background font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Prihvati
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="border border-border px-4 py-2 rounded-lg text-sm disabled:opacity-40"
            >
              Otkaži
            </button>
          </div>
        )}

        {active && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-text-secondary text-sm flex-1 min-w-[220px]">
              Korisniku je ostalo {remaining} od {CHAT_MESSAGE_LIMIT} poruka.
              Odgovori admina se ne broje.
            </p>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="border border-border px-4 py-2 rounded-lg text-sm disabled:opacity-40"
            >
              Završi
            </button>
          </div>
        )}

        {!pending && !active && (
          <p className="text-text-secondary text-sm">
            {consultation.status === "completed"
              ? "Konsultacija je završena."
              : "Konsultacija je otkazana."}
          </p>
        )}
      </div>

      <div
        ref={listRef}
        className="flex-1 min-h-[260px] max-h-[48vh] overflow-y-auto px-4 py-2 space-y-3"
      >
        {messages.length === 0 && (
          <p className="text-text-secondary text-sm text-center py-8">
            Još nema poruka.
          </p>
        )}

        {messages.map((message) => {
          const fromAdmin = message.senderRole === "admin";

          return (
            <div
              key={message.id}
              className={`flex ${fromAdmin ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                  fromAdmin
                    ? "bg-primary/15 border border-primary/30"
                    : "bg-background border border-border"
                }`}
              >
                <p className="text-[11px] text-text-secondary mb-1">
                  {fromAdmin ? "Konsultant" : "Korisnik"} ·{" "}
                  {formatDateTime(message.createdAt)}
                </p>
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {active && (
        <form
          onSubmit={onSend}
          className="border-t border-border p-3"
        >
          {sendError && (
            <p className="text-red-400 text-sm mb-2">{sendError}</p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              onKeyDown={onKeyDown}
              rows={2}
              maxLength={MESSAGE_MAX_LENGTH}
              placeholder="Napiši odgovor..."
              aria-label="Odgovor korisniku"
              className="flex-1 resize-none bg-background border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={sending || draft.trim().length === 0}
              className="bg-primary text-background font-bold px-4 py-2.5 rounded-lg text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {sending ? "Šaljem..." : "Pošalji"}
            </button>
          </div>
          <div className="mt-1 flex justify-end">
            <span className="text-[11px] text-text-secondary">
              {draft.length}/{MESSAGE_MAX_LENGTH}
            </span>
          </div>
        </form>
      )}
    </>
  );
}

function CallConsultation({
  consultation,
  busy,
  onSchedule,
  onComplete,
  onCancel,
}: {
  consultation: AdminConsultation;
  busy: boolean;
  onSchedule: (scheduledAt: string, meetingLink: string | null) => void;
  onComplete: () => void;
  onCancel: () => void;
}) {
  const canSchedule =
    consultation.status === "pending" || consultation.status === "scheduled";
  const canCancel = canSchedule;
  const canComplete = consultation.status === "scheduled";

  return (
    <div className="flex-1 overflow-y-auto max-h-[65vh] px-4 py-4 space-y-4">
      <div className="rounded-xl border border-border bg-background p-4 space-y-3">
        <div>
          <p className="text-xs text-text-secondary">Kanal</p>
          <p className="text-sm font-medium">
            {CHANNEL_LABELS[consultation.channel]}
          </p>
        </div>

        {consultation.contactPhone && (
          <div>
            <p className="text-xs text-text-secondary">Telefon</p>
            <p className="text-sm font-medium break-all">
              {consultation.contactPhone}
            </p>
            <div className="mt-1 flex gap-3 text-xs">
              {consultation.channel === "whatsapp" && (
                <a
                  href={`https://wa.me/${phoneDigits(consultation.contactPhone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Otvori WhatsApp
                </a>
              )}
              {consultation.channel === "viber" && (
                <a
                  href={`viber://chat?number=${encodeURIComponent(
                    consultation.contactPhone
                  )}`}
                  className="text-primary hover:underline"
                >
                  Otvori Viber
                </a>
              )}
            </div>
          </div>
        )}

        {consultation.proposedAt && (
          <div>
            <p className="text-xs text-text-secondary">Predloženi termin</p>
            <p className="text-sm font-medium">
              {formatDateTime(consultation.proposedAt)}
            </p>
          </div>
        )}

        {consultation.scheduledAt && (
          <div>
            <p className="text-xs text-text-secondary">Zakazani termin</p>
            <p className="text-sm font-medium">
              {formatDateTime(consultation.scheduledAt)}
            </p>
          </div>
        )}

        {consultation.meetingLink && (
          <div>
            <p className="text-xs text-text-secondary">Google Meet</p>
            <a
              href={consultation.meetingLink}
              target="_blank"
              rel="noreferrer"
              className="text-primary text-sm hover:underline break-all"
            >
              {consultation.meetingLink}
            </a>
          </div>
        )}

        {consultation.completedAt && (
          <div>
            <p className="text-xs text-text-secondary">Završeno</p>
            <p className="text-sm font-medium">
              {formatDateTime(consultation.completedAt)}
            </p>
          </div>
        )}

        {consultation.cancelledAt && (
          <div>
            <p className="text-xs text-text-secondary">Otkazano</p>
            <p className="text-sm font-medium">
              {formatDateTime(consultation.cancelledAt)}
            </p>
          </div>
        )}
      </div>

      {canSchedule && (
        <ScheduleForm
          key={`${consultation.id}:${consultation.status}:${
            consultation.scheduledAt ?? "none"
          }`}
          consultation={consultation}
          busy={busy}
          onSubmit={onSchedule}
        />
      )}

      {(canComplete || canCancel) && (
        <div className="flex flex-wrap gap-2">
          {canComplete && (
            <button
              type="button"
              onClick={onComplete}
              disabled={busy}
              className="bg-primary text-background font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Završi poziv
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="border border-border px-4 py-2 rounded-lg text-sm disabled:opacity-40"
            >
              Otkaži
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ScheduleForm({
  consultation,
  busy,
  onSubmit,
}: {
  consultation: AdminConsultation;
  busy: boolean;
  onSubmit: (scheduledAt: string, meetingLink: string | null) => void;
}) {
  const [scheduledInput, setScheduledInput] = useState(
    toDateTimeLocalValue(consultation.scheduledAt ?? consultation.proposedAt)
  );
  const [meetingLink, setMeetingLink] = useState(
    consultation.meetingLink ?? ""
  );
  const [formError, setFormError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!scheduledInput) {
      setFormError("Izaberi datum i vreme.");
      return;
    }

    const scheduledAt = new Date(scheduledInput);

    if (
      Number.isNaN(scheduledAt.getTime()) ||
      scheduledAt.getTime() <= Date.now()
    ) {
      setFormError("Termin mora biti u budućnosti.");
      return;
    }

    if (consultation.channel === "meet" && !meetingLink.trim()) {
      setFormError("Unesi Google Meet link.");
      return;
    }

    onSubmit(
      scheduledAt.toISOString(),
      consultation.channel === "meet" ? meetingLink.trim() : null
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-background p-4 space-y-3"
    >
      {formError && <p className="text-red-400 text-sm">{formError}</p>}

      <label className="block">
        <span className="block text-xs text-text-secondary mb-1.5">
          {consultation.status === "scheduled"
            ? "Promeni termin"
            : "Zakaži termin"}
        </span>
        <input
          type="datetime-local"
          value={scheduledInput}
          onChange={(event) => setScheduledInput(event.target.value)}
          required
          className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-primary [color-scheme:dark]"
        />
      </label>

      {consultation.channel === "meet" && (
        <label className="block">
          <span className="block text-xs text-text-secondary mb-1.5">
            Google Meet link
          </span>
          <input
            type="url"
            value={meetingLink}
            onChange={(event) => setMeetingLink(event.target.value)}
            required
            placeholder="https://meet.google.com/..."
            className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-primary"
          />
        </label>
      )}

      <button
        type="submit"
        disabled={busy}
        className="bg-primary text-background font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {busy
          ? "Čuvanje..."
          : consultation.status === "scheduled"
            ? "Promeni termin"
            : "Zakaži termin"}
      </button>
    </form>
  );
}
