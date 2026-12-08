import { fetch } from "expo/fetch";
import { API_URL, getToken } from "./api";

export type ChatRole = "user" | "assistant";

export interface ChatTurn {
  role: ChatRole;
  content: string;
}

export type ChatEvent =
  | { type: "delta"; text: string }
  | { type: "escalated" }
  | { type: "sources"; sources: unknown[] }
  | { type: "error" };

function decodeUtf8(bytes: Uint8Array): string {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder().decode(bytes);
  }

  let out = "";
  let i = 0;

  while (i < bytes.length) {
    const b = bytes[i];

    if (b < 0x80) {
      out += String.fromCharCode(b);
      i += 1;
    } else if (b < 0xe0) {
      out += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f));
      i += 2;
    } else if (b < 0xf0) {
      out += String.fromCharCode(
        ((b & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f)
      );
      i += 3;
    } else {
      const cp =
        ((b & 0x07) << 18) |
        ((bytes[i + 1] & 0x3f) << 12) |
        ((bytes[i + 2] & 0x3f) << 6) |
        (bytes[i + 3] & 0x3f);
      out += String.fromCodePoint(cp);
      i += 4;
    }
  }

  return out;
}

export async function* streamAnswer(
  params: { message: string; lang: "sr" | "en"; history: ChatTurn[] },
  signal: AbortSignal
): AsyncGenerator<ChatEvent> {
  const token = await getToken();
  if (!token) throw new Error("NO_SESSION");

  const resp = await fetch(`${API_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message: params.message,
      lang: params.lang,
      history: params.history.slice(-12),
    }),
    signal,
  });

  if (resp.status === 401) throw new Error("UNAUTHORIZED");
  if (!resp.ok || !resp.body) throw new Error(`HTTP_${resp.status}`);

  const reader = resp.body.getReader();
  let pending: number[] = [];

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      for (const byte of value) {
        pending.push(byte);
      }

      while (true) {
        const sep = pending.findIndex(
          (byte, i) => byte === 10 && pending[i + 1] === 10
        );

        if (sep === -1) break;

        const block = decodeUtf8(
          Uint8Array.from(pending.slice(0, sep))
        );

        pending = pending.slice(sep + 2);

        for (const raw of block.split("\n")) {
          const line = raw.trim();

          if (!line.startsWith("data:")) continue;

          const payload = line.slice(5).trim();

          if (!payload) continue;

          const parsed = JSON.parse(payload);

          if (parsed.error) {
            throw new Error("AI_STREAM_ERROR");
          }

          if (typeof parsed.delta === "string") {
            yield { type: "delta", text: parsed.delta };
          }

          if (parsed.escalated === true) {
            yield { type: "escalated" };
          }

          if (Array.isArray(parsed.sources) && parsed.sources.length > 0) {
            yield { type: "sources", sources: parsed.sources };
          }

          if (parsed.done === true) return;
        }
      }
    }

    throw new Error("AI_STREAM_INCOMPLETE");
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
