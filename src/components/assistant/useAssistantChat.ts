"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_HISTORY_MESSAGES, MAX_MESSAGE_CHARS, SESSION_TTL_MS, type AssistantErrorCode } from "@/lib/assistant/config";
import { matchFaq } from "@/lib/assistant/faq";

export type UiMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: number;
  /** Assistant message still receiving text. */
  streaming?: boolean;
  /** Assistant message that is a notice (error / fallback), not model output. Never sent back as context. */
  notice?: AssistantErrorCode | "faq";
  /** Show the predefined-FAQ cards under this notice. */
  showFaqs?: boolean;
  /** Real upstream error. The server only sends it in development, so it never reaches production visitors. */
  debug?: string;
};

type Stored = { sessionId: string; updatedAt: number; messages: UiMessage[] };

const STORAGE_KEY = "moktubat_agent_session_v1";

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

function readStore(): Stored | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Stored;
    if (!s || typeof s.sessionId !== "string" || !Array.isArray(s.messages) || typeof s.updatedAt !== "number") return null;
    if (Date.now() - s.updatedAt > SESSION_TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    // A message that was mid-stream when the tab closed can never finish.
    s.messages = s.messages.map((m) => (m.streaming ? { ...m, streaming: false } : m));
    return s;
  } catch {
    return null;
  }
}

function writeStore(s: Stored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* private mode or full storage: the chat still works, it just will not be restored */
  }
}

/**
 * Chat state, streaming and the 30-minute session.
 * Only the visitor's own messages and the answers are stored, in this browser's localStorage,
 * and they are removed after 30 minutes without activity or when the visitor clears the chat.
 */
export function useAssistantChat() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [expiredNotice, setExpiredNotice] = useState(false);
  const sessionId = useRef<string>("");
  const abort = useRef<AbortController | null>(null);
  const messagesRef = useRef<UiMessage[]>([]);
  const busyRef = useRef(false);

  const commit = useCallback((next: UiMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const persist = useCallback((list: UiMessage[]) => {
    if (list.length === 0) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      return;
    }
    writeStore({ sessionId: sessionId.current, updatedAt: Date.now(), messages: list });
  }, []);

  // Restore on mount.
  useEffect(() => {
    const stored = readStore();
    sessionId.current = stored?.sessionId ?? newId().replace(/-/g, "");
    // Restoring from localStorage can only happen on the client, after hydration.
    if (stored) commit(stored.messages);
    setReady(true);
  }, [commit]);

  // Expire after 30 minutes of inactivity, even while the page stays open.
  useEffect(() => {
    const t = setInterval(() => {
      if (busyRef.current || messagesRef.current.length === 0) return;
      const s = readStore(); // removes the entry itself if it has expired
      if (!s) {
        sessionId.current = newId().replace(/-/g, "");
        commit([]);
        setExpiredNotice(true);
      }
    }, 15_000);
    return () => clearInterval(t);
  }, [commit]);

  const clear = useCallback(() => {
    abort.current?.abort();
    busyRef.current = false;
    setBusy(false);
    setExpiredNotice(false);
    sessionId.current = newId().replace(/-/g, "");
    commit([]);
    persist([]);
  }, [commit, persist]);

  const stop = useCallback(() => abort.current?.abort(), []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.replace(/\r\n?/g, "\n").trim();
      if (!text || text.length > MAX_MESSAGE_CHARS || busyRef.current) return;

      setExpiredNotice(false);
      const userMsg: UiMessage = { id: newId(), role: "user", content: text, at: Date.now() };
      const replyId = newId();
      const reply: UiMessage = { id: replyId, role: "assistant", content: "", at: Date.now(), streaming: true };

      // Context for the model: real conversation turns only (no notices, no empty bubbles).
      const history = messagesRef.current
        .filter((m) => !m.notice && m.content.trim() && !m.streaming)
        .slice(-(MAX_HISTORY_MESSAGES - 1))
        .map((m) => ({ role: m.role, content: m.content }));
      // The API requires the context to begin with a user turn.
      while (history.length && history[0].role !== "user") history.shift();

      const base = [...messagesRef.current, userMsg];
      commit([...base, reply]);
      busyRef.current = true;
      setBusy(true);

      const ctrl = new AbortController();
      abort.current = ctrl;

      const update = (patch: Partial<UiMessage>) => {
        commit(messagesRef.current.map((m) => (m.id === replyId ? { ...m, ...patch } : m)));
      };

      // AI unavailable: answer from the predefined FAQs when one fits, otherwise offer them.
      const fallback = (code: AssistantErrorCode, message: string, debug?: string) => {
        const faq = matchFaq(text);
        if (faq) {
          update({ content: `${message}\n\nHere is the closest quick answer:\n\n${faq.answer}`, streaming: false, notice: code, showFaqs: true, debug });
        } else {
          update({ content: message, streaming: false, notice: code, showFaqs: true, debug });
        }
      };

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({ sessionId: sessionId.current, messages: [...history, { role: "user", content: text }] }),
        });

        if (!res.ok) {
          let code: AssistantErrorCode = "unavailable";
          let message = "Something went wrong. Please try again.";
          let debug: string | undefined;
          try {
            const j = await res.json();
            code = j.error?.code ?? code;
            message = j.error?.message ?? message;
            debug = j.error?.debug;
          } catch {
            /* keep defaults */
          }
          if (code === "quota_exhausted" || code === "not_configured" || code === "unavailable") fallback(code, message, debug);
          else update({ content: message, streaming: false, notice: code, debug });
          return;
        }
        if (!res.body) throw new Error("no body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let acc = "";
        let failed: { code: AssistantErrorCode; message: string } | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) !== -1) {
            const l = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!l) continue;
            try {
              const ev = JSON.parse(l);
              if (ev.type === "delta" && typeof ev.text === "string") {
                acc += ev.text;
                update({ content: acc });
              } else if (ev.type === "error") {
                failed = { code: ev.code, message: ev.message };
              }
            } catch {
              /* ignore a malformed line */
            }
          }
        }

        if (failed && !acc) fallback(failed.code, failed.message);
        else if (failed) update({ content: `${acc}\n\n(The answer was cut short: ${failed.message})`, streaming: false });
        else update({ streaming: false });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          const cur = messagesRef.current.find((m) => m.id === replyId);
          if (cur && !cur.content) commit(messagesRef.current.filter((m) => m.id !== replyId));
          else update({ streaming: false });
        } else {
          update({ content: "I couldn't reach the assistant. Check your connection and try again.", streaming: false, notice: "unavailable", showFaqs: true });
        }
      } finally {
        busyRef.current = false;
        setBusy(false);
        persist(messagesRef.current);
      }
    },
    [commit, persist],
  );

  /** Show a predefined answer without calling the API (used by the FAQ cards). */
  const answerLocally = useCallback(
    (question: string, answer: string) => {
      if (busyRef.current) return;
      const now = Date.now();
      commit([
        ...messagesRef.current,
        { id: newId(), role: "user", content: question, at: now },
        { id: newId(), role: "assistant", content: answer, at: now, notice: "faq" },
      ]);
      persist(messagesRef.current);
    },
    [commit, persist],
  );

  return { messages, busy, ready, expiredNotice, send, stop, clear, answerLocally };
}
