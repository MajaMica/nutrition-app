import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Link } from "react-router-dom";
import { apiGetAuth, apiPost } from "../lib/api";

type SupportUser = {
  id: string;
  email: string;
  name: string | null;
};

type SupportThread = {
  user: SupportUser;
  lastMessageAt: string | null;
  unreadCount: number;
  hasAccess: boolean;
};

type SupportMessage = {
  id: string;
  userId: string;
  senderId: string;
  senderRole: "user" | "admin";
  body: string;
  readAt: string | null;
  createdAt: string;
};

type ThreadsResponse = {
  threads: SupportThread[];
  hasMore: boolean;
};

type MessagesResponse = {
  user: SupportUser;
  messages: SupportMessage[];
  hasMore: boolean;
};

const THREAD_POLL_MS = 10_000;
const MESSAGE_POLL_MS = 3_000;
const MESSAGE_MAX_LENGTH = 2000;

function formatThreadTime(value: string) {
  const date = new Date(value);
  const now = new Date();

  return date.toDateString() === now.toDateString()
    ? date.toLocaleTimeString("sr-RS", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("sr-RS");
}

function formatMessageTime(value: string) {
  return new Date(value).toLocaleString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mergeMessages(
  current: SupportMessage[],
  incoming: SupportMessage[]
): SupportMessage[] {
  const byId = new Map<string, SupportMessage>();

  for (const message of [...current, ...incoming]) {
    byId.set(message.id, message);
  }

  return [...byId.values()].sort((left, right) => {
    const difference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();

    return difference !== 0 ? difference : left.id.localeCompare(right.id);
  });
}

export default function Messages() {
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await apiGetAuth<ThreadsResponse>(
          "/admin/support/threads?limit=100"
        );
        if (cancelled) return;
        setThreads(data.threads);
        setError("");
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Greška pri učitavanju");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(load, THREAD_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const markThreadRead = useCallback((userId: string) => {
    setThreads((previous) =>
      previous.map((thread) =>
        thread.user.id === userId ? { ...thread, unreadCount: 0 } : thread
      )
    );
  }, []);

  const query = search.trim().toLowerCase();
  const visibleThreads = query
    ? threads.filter(
        (thread) =>
          thread.user.email.toLowerCase().includes(query) ||
          (thread.user.name ?? "").toLowerCase().includes(query)
      )
    : threads;

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Poruke</h1>
          <p className="text-text-secondary text-sm mt-1">
            Razgovori i korisnici sa pristupom podršci.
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

      <div className="grid gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
        <div
          className={`${
            selectedUserId ? "hidden md:flex" : "flex"
          } flex-col bg-surface border border-border rounded-2xl overflow-hidden`}
        >
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-bold text-sm">Kontakti</h2>
          </div>

          <div className="p-3 border-b border-border">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pretraži po mejlu ili imenu..."
              aria-label="Pretraga kontakata"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-primary"
            />
          </div>

          <div className="flex-1 overflow-y-auto max-h-[65vh]">
            {loading && (
              <p className="p-4 text-text-secondary text-sm">Učitavanje...</p>
            )}

            {!loading && visibleThreads.length === 0 && (
              <p className="p-4 text-text-secondary text-sm">
                {search.trim()
                  ? "Nema rezultata za tu pretragu."
                  : "Nema korisnika sa pristupom."}
              </p>
            )}

            {visibleThreads.map((thread) => {
              const selected = thread.user.id === selectedUserId;

              return (
                <button
                  key={thread.user.id}
                  type="button"
                  onClick={() => setSelectedUserId(thread.user.id)}
                  className={`w-full text-left px-4 py-3 border-b border-border last:border-b-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                    selected ? "bg-primary/10" : "hover:bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium break-all">
                        {thread.user.email}
                      </p>
                      <p className="text-text-secondary text-xs mt-0.5">
                        {thread.user.name || "Bez imena"}
                      </p>
                      {!thread.hasAccess && (
                        <p className="text-amber-400 text-[11px] mt-0.5">
                          Bez pristupa
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-text-secondary text-[11px] whitespace-nowrap">
                        {thread.lastMessageAt
                          ? formatThreadTime(thread.lastMessageAt)
                          : "Nema poruka"}
                      </span>
                      {thread.unreadCount > 0 && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-background">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`${
            selectedUserId ? "flex" : "hidden md:flex"
          } flex-col bg-surface border border-border rounded-2xl overflow-hidden`}
        >
          {selectedUserId ? (
            <Conversation
              key={selectedUserId}
              userId={selectedUserId}
              onBack={() => setSelectedUserId(null)}
              onRead={markThreadRead}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 min-h-[420px]">
              <p className="text-text-secondary text-sm">
                Izaberi razgovor sa liste.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Conversation({
  userId,
  onBack,
  onRead,
}: {
  userId: string;
  onBack: () => void;
  onRead: (userId: string) => void;
}) {
  const [user, setUser] = useState<SupportUser | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [scrollTicket, setScrollTicket] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = listRef.current;
    if (!node || scrollTicket === 0) return;
    node.scrollTop = node.scrollHeight;
  }, [scrollTicket]);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    async function load() {
      if (inFlight) return;
      inFlight = true;

      try {
        const data = await apiGetAuth<MessagesResponse>(
          `/admin/support/threads/${userId}/messages?limit=50`
        );
        if (cancelled) return;

        setUser(data.user);
        setError("");

        const node = listRef.current;
        const shouldScroll =
          !node ||
          node.scrollHeight - node.scrollTop - node.clientHeight < 80;

        setMessages((previous) => mergeMessages(previous, data.messages));
        if (shouldScroll) setScrollTicket((value) => value + 1);

        const hasUnreadUserMessages = data.messages.some(
          (message) => message.senderRole === "user" && message.readAt === null
        );

        if (hasUnreadUserMessages) {
          await apiPost<{ ok: boolean }>(
            `/admin/support/threads/${userId}/read`,
            {}
          );
          if (cancelled) return;
          onRead(userId);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Greška pri učitavanju");
        }
      } finally {
        inFlight = false;
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    const timer = setInterval(load, MESSAGE_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userId, onRead]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();

    if (!body || sending) return;

    setSending(true);
    setSendError("");

    try {
      const message = await apiPost<SupportMessage>(
        `/admin/support/threads/${userId}/messages`,
        { body }
      );
      setMessages((previous) => mergeMessages(previous, [message]));
      setDraft("");
      setScrollTicket((value) => value + 1);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Poruka nije poslata");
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

  return (
    <>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <button
          type="button"
          onClick={onBack}
          aria-label="Nazad na razgovore"
          className="md:hidden w-9 h-9 -ml-2 flex items-center justify-center rounded-lg text-text-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          ←
        </button>
        <div className="min-w-0">
          <p className="font-bold text-sm break-all">
            {user?.email ?? "Učitavanje..."}
          </p>
          <p className="text-text-secondary text-xs">
            {user?.name || "Bez imena"}
          </p>
        </div>
      </div>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Poruke razgovora"
        className="flex-1 min-h-[320px] max-h-[60vh] overflow-y-auto px-4 py-4 space-y-3"
      >
        {loading && (
          <p className="text-text-secondary text-sm">Učitavanje...</p>
        )}

        {!loading && messages.length === 0 && !error && (
          <p className="text-text-secondary text-sm text-center py-8">
            Još nema poruka.
          </p>
        )}

        {error && <p className="text-red-400 text-sm">{error}</p>}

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
                  {fromAdmin ? "Podrška" : "Korisnik"} ·{" "}
                  {formatMessageTime(message.createdAt)}
                </p>
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="border-t border-border p-3">
        {sendError && (
          <p className="text-red-400 text-sm mb-2">{sendError}</p>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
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
    </>
  );
}
