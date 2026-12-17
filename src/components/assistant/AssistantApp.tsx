"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import { FONT } from "@/styles/font";
import { device } from "@/styles/device";
import { AGENT_NAME, MAX_MESSAGE_CHARS } from "@/lib/assistant/config";
import { SUGGESTED_QUESTIONS } from "@/lib/assistant/faq";
import { contact, profile } from "@/lib/assistant/knowledge";
import AssistantEffects from "./AssistantEffects";
import CatMascot, { PeekingCat } from "./CatMascot";
import { useAssistantChat, type UiMessage } from "./useAssistantChat";

/* Palette: the portfolio's own orange + ink, with a few tints of the ink for surfaces. */
const ORANGE = "#ff5948";
const INK = "#1e1e1e";
const BG = "#151515";
const SURFACE = "#232323";
const SURFACE_2 = "#2b2b2b";
const LINE = "rgba(255,255,255,0.09)";
const MUTED = "#a3a3a3";
const ONLINE = "#3ddc84";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

// Every card and badge uses an exact question from the Q&A knowledge base (lib/assistant/faq.ts),
// so each one has an approved answer, including a polite "not provided" where the portfolio is silent.
const SUGGESTIONS = SUGGESTED_QUESTIONS.map((f) => f.question);

const CATEGORIES = [
  { label: "Frontend", q: "What is his experience with React and Next.js?" },
  { label: "Backend", q: "What backend technologies does he use?" },
  { label: "Payments", q: "What payment integrations has he implemented?" },
  { label: "DevOps", q: "Does he have experience with Docker and Kubernetes?" },
  { label: "Projects", q: "What projects has he developed?" },
  { label: "Experience", q: "Tell me about his Working Experiences." },
];

/* ───────── animation ───────── */
const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(61, 220, 132, 0.55); }
  70% { box-shadow: 0 0 0 7px rgba(61, 220, 132, 0); }
  100% { box-shadow: 0 0 0 0 rgba(61, 220, 132, 0); }
`;
const rise = keyframes`from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; }`;
const blink = keyframes`50% { opacity: 0; }`;
const bounce = keyframes`0%, 80%, 100% { transform: translateY(0); opacity: 0.4; } 40% { transform: translateY(-4px); opacity: 1; }`;

/* ───────── layout ───────── */
const Screen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  background: ${BG};
  color: #fff;
  font-family: ${FONT.oktaNeue};
  /* iOS: the visible height, not the height under the browser bar */
  height: 100dvh;
`;

const TopBar = styled.header`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  border-bottom: 1px solid ${LINE};
  background: ${INK};

  @media ${device.sm} { padding: 10px 12px; }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const Avatar = styled.div<{ $size?: number }>`
  position: relative;
  flex: none;
  width: ${(p) => p.$size ?? 44}px;
  height: ${(p) => p.$size ?? 44}px;
  border-radius: 50%;
  background: ${ORANGE};
  display: grid;
  place-items: center;
  font-family: ${FONT.alphaLyrae};
  font-size: ${(p) => Math.round((p.$size ?? 44) * 0.36)}px;
  letter-spacing: 0.02em;
  color: #fff;
`;

const HeaderCat = styled.div`
  position: relative;
  flex: none;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: ${BG};
  border: 1px solid ${LINE};
`;

const TermWrap = styled.div`
  position: relative;
  margin-top: 34px;
`;

const DebugNote = styled.code`
  max-width: 100%;
  padding: 6px 10px;
  border-radius: 8px;
  background: #0f0f0f;
  border: 1px dashed rgba(255, 89, 72, 0.5);
  color: #ffb4ab;
  font-family: ${MONO};
  font-size: 11.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
`;

const OnlineDot = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: ${ONLINE};
  border: 2px solid ${INK};
  animation: ${pulse} 2.4s ease-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const BrandText = styled.div`
  min-width: 0;
  h1 {
    font-family: ${FONT.alphaLyrae};
    font-weight: 500;
    font-size: 20px;
    line-height: 1.1;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    overflow-wrap: anywhere;
  }
  p {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 3px;
    font-size: 13px;
    color: ${MUTED};
  }
  p::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${ONLINE};
  }
  @media ${device.sm} { h1 { font-size: 16px; } }
`;

const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
`;

const pillButton = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 100px;
  border: 1px solid ${LINE};
  background: transparent;
  color: #fff;
  font-family: ${FONT.oktaNeue};
  font-size: 14px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;

  @media (hover: hover) {
    &:hover { background: rgba(255, 255, 255, 0.07); border-color: rgba(255, 255, 255, 0.25); }
  }
  &:focus-visible { outline: 2px solid ${ORANGE}; outline-offset: 2px; }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

const BackLink = styled.a`
  ${pillButton}
  @media ${device.sm} { padding: 0 12px; span { display: none; } }
`;
const ClearButton = styled.button`
  ${pillButton}
`;

const Main = styled.main`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);

  /* Phones and tablets: one column that scrolls as a whole; the composer sticks to the bottom. */
  @media ${device.lg} {
    display: block;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
`;

/* ───────── sidebar ───────── */
const Aside = styled.aside`
  min-height: 0;
  overflow-y: auto;
  padding: 24px 20px;
  border-right: 1px solid ${LINE};
  display: flex;
  flex-direction: column;
  gap: 24px;

  @media ${device.lg} {
    overflow: visible;
    border-right: 0;
    padding: 16px 12px 0;
    gap: 16px;
    &[data-chatting="true"] { display: none; }
  }
`;

const Terminal = styled.section`
  border: 1px solid ${LINE};
  border-radius: 12px;
  background: #0f0f0f;
  overflow: hidden;
  font-family: ${MONO};
  font-size: 13px;
  line-height: 1.7;

  header {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    border-bottom: 1px solid ${LINE};
    color: ${ORANGE};
    letter-spacing: 0.08em;
    font-size: 12px;
  }
  header i { width: 8px; height: 8px; border-radius: 50%; background: #3a3a3a; }
  header i:first-child { background: ${ORANGE}; }
  header span { margin-left: 6px; }

  dl { padding: 12px 14px 14px; }
  dl > div { display: flex; gap: 8px; }
  dt { flex: none; color: ${ORANGE}; }
  dt::before { content: "$ "; color: #6b6b6b; }
  dd { color: #e8e8e8; overflow-wrap: anywhere; }
`;

const SideLabel = styled.h2`
  margin-bottom: 10px;
  font-family: ${FONT.oktaNeue};
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${MUTED};
`;

const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Badge = styled.button`
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 100px;
  border: 1px solid ${LINE};
  background: ${SURFACE};
  color: #fff;
  font-family: ${FONT.oktaNeue};
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;

  @media (hover: hover) {
    &:hover:not(:disabled) { border-color: ${ORANGE}; background: rgba(255, 89, 72, 0.12); }
  }
  &:active:not(:disabled) { transform: scale(0.97); }
  &:focus-visible { outline: 2px solid ${ORANGE}; outline-offset: 2px; }
  &:disabled { opacity: 0.45; cursor: not-allowed; }
`;

const Fine = styled.p`
  font-size: 12.5px;
  line-height: 1.55;
  color: ${MUTED};
  a { color: #fff; text-underline-offset: 3px; overflow-wrap: anywhere; }
  a:focus-visible { outline: 2px solid ${ORANGE}; outline-offset: 2px; }
`;

/* ───────── chat ───────── */
const Chat = styled.section`
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: ${BG};

  @media ${device.lg} { display: block; }
`;

const Feed = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 24px clamp(12px, 4vw, 40px) 12px;
  scrollbar-width: thin;
  scrollbar-color: ${ORANGE} transparent;

  @media ${device.lg} { overflow: visible; padding-top: 16px; }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Log = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Row = styled.div<{ $user?: boolean }>`
  display: flex;
  gap: 10px;
  justify-content: ${(p) => (p.$user ? "flex-end" : "flex-start")};
  animation: ${rise} 0.3s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Stack = styled.div<{ $user?: boolean }>`
  min-width: 0;
  max-width: min(100%, 640px);
  display: flex;
  flex-direction: column;
  align-items: ${(p) => (p.$user ? "flex-end" : "flex-start")};
  gap: 6px;
`;

const Bubble = styled.div<{ $user?: boolean; $notice?: boolean }>`
  padding: 12px 16px;
  border-radius: ${(p) => (p.$user ? "18px 18px 4px 18px" : "18px 18px 18px 4px")};
  background: ${(p) => (p.$user ? ORANGE : SURFACE)};
  border: 1px solid ${(p) => (p.$user ? ORANGE : p.$notice ? "rgba(255, 89, 72, 0.4)" : LINE)};
  color: #fff;
  font-size: 15.5px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;

  p + p, p + ul, ul + p { margin-top: 10px; }
  ul { list-style: none; display: flex; flex-direction: column; gap: 5px; white-space: normal; }
  li { position: relative; padding-left: 16px; }
  li::before { content: ""; position: absolute; left: 2px; top: 0.7em; width: 5px; height: 5px; border-radius: 50%; background: ${ORANGE}; }
  strong { font-weight: 600; }
  a { color: inherit; text-underline-offset: 3px; }
  a:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
`;

const Caret = styled.span`
  display: inline-block;
  width: 7px;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: ${ORANGE};
  animation: ${blink} 1s steps(1) infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const Typing = styled.div`
  display: inline-flex;
  gap: 5px;
  padding: 4px 2px;
  span {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${MUTED};
    animation: ${bounce} 1.2s ease-in-out infinite;
  }
  span:nth-child(2) { animation-delay: 0.15s; }
  span:nth-child(3) { animation-delay: 0.3s; }
  @media (prefers-reduced-motion: reduce) { span { animation: none; opacity: 0.7; } }
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${MUTED};
`;

const CopyBtn = styled.button`
  min-height: 28px;
  padding: 0 10px;
  border-radius: 100px;
  border: 1px solid ${LINE};
  background: transparent;
  color: ${MUTED};
  font-family: ${FONT.oktaNeue};
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
  @media (hover: hover) { &:hover { color: #fff; border-color: rgba(255, 255, 255, 0.3); } }
  &:focus-visible { outline: 2px solid ${ORANGE}; outline-offset: 2px; }
`;

const Welcome = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Suggest = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
  gap: 10px;
`;

const Card = styled.button`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px;
  text-align: left;
  border-radius: 14px;
  border: 1px solid ${LINE};
  background: ${SURFACE};
  color: #fff;
  font-family: ${FONT.oktaNeue};
  font-size: 14.5px;
  line-height: 1.4;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;

  svg { flex: none; margin-top: 2px; color: ${ORANGE}; transition: transform 0.2s ease; }

  @media (hover: hover) {
    &:hover:not(:disabled) { border-color: ${ORANGE}; background: ${SURFACE_2}; transform: translateY(-2px); }
    &:hover:not(:disabled) svg { transform: translate(2px, -2px); }
  }
  &:focus-visible { outline: 2px solid ${ORANGE}; outline-offset: 2px; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover:not(:disabled), &:hover:not(:disabled) svg { transform: none; }
  }
`;

const FaqList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
`;

const Composer = styled.div`
  flex: none;
  padding: 10px clamp(12px, 4vw, 40px) calc(12px + env(safe-area-inset-bottom));
  border-top: 1px solid ${LINE};
  background: ${INK};

  @media ${device.lg} { position: sticky; bottom: 0; z-index: 2; }
`;

const ComposerInner = styled.form`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
`;

const Field = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 8px 8px 16px;
  border-radius: 22px;
  border: 1px solid ${LINE};
  background: ${SURFACE};
  transition: border-color 0.2s ease;
  &:focus-within { border-color: ${ORANGE}; }

  textarea {
    flex: 1;
    min-width: 0;
    resize: none;
    border: 0;
    outline: 0;
    background: transparent;
    color: #fff;
    font-family: ${FONT.oktaNeue};
    /* 16px stops iOS from zooming the page when the field is focused */
    font-size: 16px;
    line-height: 1.5;
    padding: 6px 0;
    max-height: 132px;
  }
  textarea::placeholder { color: #7d7d7d; }
`;

const SendBtn = styled.button`
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  display: grid;
  place-items: center;
  background: ${ORANGE};
  color: #fff;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
  @media (hover: hover) { &:hover:not(:disabled) { background: #ff6a5b; } }
  &:active:not(:disabled) { transform: scale(0.94); }
  &:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  &:disabled { opacity: 0.35; cursor: not-allowed; }
`;

const Hint = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  padding: 0 6px;
  font-size: 12px;
  line-height: 1.4;
  color: #8a8a8a;
  @media (hover: none) { .kbd { display: none; } }
`;

const Banner = styled.div`
  align-self: center;
  padding: 8px 14px;
  border-radius: 100px;
  border: 1px solid ${LINE};
  background: ${SURFACE};
  color: ${MUTED};
  font-size: 13px;
  text-align: center;
`;

/* ───────── small pieces ───────── */
const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Renders light formatting (**bold**, https links) as React nodes. Never injects HTML. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s)]+)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
        const md = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(p);
        if (md) return <a key={i} href={md[2]} target="_blank" rel="noopener noreferrer">{md[1]}</a>;
        if (/^https?:\/\//.test(p)) {
          const url = p.replace(/[.,;:!?]+$/, "");
          return (
            <span key={i}>
              <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
              {p.slice(url.length)}
            </span>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

const ITEM = /^\s*[-*•]\s+/;

function RichText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let startNew = true;
  for (const raw of text.split("\n")) {
    if (!raw.trim()) {
      startNew = true; // blank line = paragraph break
      continue;
    }
    const isItem = ITEM.test(raw);
    const line = raw.replace(ITEM, "");
    const last = blocks[blocks.length - 1];
    if (!startNew && last && last.list === isItem) last.lines.push(line);
    else blocks.push({ list: isItem, lines: [line] });
    startNew = false;
  }
  return (
    <>
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i}>{b.lines.map((l, j) => <li key={j}><Inline text={l} /></li>)}</ul>
        ) : (
          <p key={i}>{b.lines.map((l, j) => <span key={j}>{j > 0 && <br />}<Inline text={l} /></span>)}</p>
        ),
      )}
    </>
  );
}

const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function MessageView({ m, isLast, busy, onFaq }: { m: UiMessage; isLast: boolean; busy: boolean; onFaq: (q: string, a: string) => void }) {
  const [copied, setCopied] = useState(false);
  const isUser = m.role === "user";

  const copy = async () => {
    const plain = m.content.replace(/\*\*/g, "");
    try {
      await navigator.clipboard.writeText(plain);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = plain;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* nothing more to try */ }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Row $user={isUser}>
      {!isUser && <Avatar $size={32} aria-hidden="true">MJ</Avatar>}
      <Stack $user={isUser}>
        <Bubble $user={isUser} $notice={!!m.notice && m.notice !== "faq"} aria-busy={m.streaming || undefined}>
          {m.streaming && !m.content ? (
            <Typing role="status" aria-label={`${AGENT_NAME} is typing`}><span /><span /><span /></Typing>
          ) : isUser ? (
            m.content
          ) : (
            <>
              <RichText text={m.content} />
              {m.streaming && <Caret aria-hidden="true" />}
            </>
          )}
        </Bubble>
        {m.debug && <DebugNote>dev only · {m.debug}</DebugNote>}
        {m.showFaqs && isLast && (
          <FaqList aria-label="Quick answers">
            {SUGGESTED_QUESTIONS.map((f) => (
              <Badge key={f.id} type="button" disabled={busy} onClick={() => onFaq(f.question, f.answer)}>{f.question}</Badge>
            ))}
          </FaqList>
        )}
        <Meta>
          <time dateTime={new Date(m.at).toISOString()}>{fmtTime(m.at)}</time>
          {!isUser && !m.streaming && m.content && (
            <CopyBtn type="button" onClick={copy} aria-label="Copy response">{copied ? "Copied" : "Copy"}</CopyBtn>
          )}
        </Meta>
      </Stack>
    </Row>
  );
}

/* ───────── page ───────── */
// The site's global cursor hides the system pointer and draws a paw underneath this full-screen page, which would
// leave visitors with no pointer here. On this page only, give the system pointer back (arrow, hand on controls,
// I-beam in the message field); AssistantEffects adds the orange ring on top.
const ASSISTANT_PAGE_CSS = `
html,body{overflow:hidden}
#oneko{display:none!important}
*{cursor:auto!important}
a,button,[role="button"],summary,select,label[for]{cursor:pointer!important}
button:disabled{cursor:not-allowed!important}
textarea,input{cursor:text!important}
`;
export default function AssistantApp() {
  const { messages, busy, ready, expiredNotice, send, stop, clear, answerLocally } = useAssistantChat();
  const [draft, setDraft] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const chatting = messages.length > 0;
  const lastContentLen = messages[messages.length - 1]?.content.length ?? 0;

  // Keep the newest text in view while streaming.
  useEffect(() => {
    if (!ready || !chatting) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !busy;
    endRef.current?.scrollIntoView({ block: "end", behavior: smooth ? "smooth" : "auto" });
  }, [messages.length, lastContentLen, busy, ready, chatting]);

  // The textarea grows with its content (up to ~5 lines).
  useLayoutEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [draft]);

  const submit = useCallback(
    (text: string) => {
      if (!text.trim() || busy) return;
      setDraft("");
      send(text);
      taRef.current?.focus();
    },
    [busy, send],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, Shift+Enter adds a line. Ignore Enter while an IME is composing text.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(draft);
    }
  };

  const left = MAX_MESSAGE_CHARS - draft.length;

  return (
    <Screen>
      {/* The assistant is a standalone page: lock the portfolio's scroll behind it and hide the site's roaming cat (it would sit on top of the chat). */}
      <style>{ASSISTANT_PAGE_CSS}</style>
      <AssistantEffects />

      <TopBar>
        <Brand>
          <HeaderCat aria-hidden="true">
            <CatMascot size={46} />
            <OnlineDot />
          </HeaderCat>
          <BrandText>
            <h1>{AGENT_NAME}</h1>
            <p>Online · Ready to chat</p>
          </BrandText>
        </Brand>
        <TopActions>
          <ClearButton type="button" onClick={clear} disabled={!chatting} aria-label="Clear conversation">
            Clear
          </ClearButton>
          <BackLink href="/" aria-label="Back to portfolio">
            <span>Portfolio</span>
            <Arrow />
          </BackLink>
        </TopActions>
      </TopBar>

      <Main data-lenis-prevent>
        <Aside data-chatting={chatting} aria-label="About the agent">
          <TermWrap>
            <PeekingCat><CatMascot size={60} paws /></PeekingCat>
          <Terminal aria-label="Agent profile">
            <header>
              <i /><i /><i />
              <span>$ AGENT.PROFILE $</span>
            </header>
            <dl>
              <div><dt>name:</dt><dd>{profile.agentOwner}</dd></div>
              <div><dt>role:</dt><dd>{profile.role}</dd></div>
              <div><dt>primary_focus:</dt><dd>{profile.primaryFocus}</dd></div>
              <div><dt>stack:</dt><dd>{profile.stackHeadline.join(", ")}</dd></div>
            </dl>
          </Terminal>
          </TermWrap>

          <div>
            <SideLabel>Explore by topic</SideLabel>
            <Badges>
              {CATEGORIES.map((c) => (
                <Badge key={c.label} type="button" disabled={busy} onClick={() => submit(c.q)}>{c.label}</Badge>
              ))}
            </Badges>
          </div>

          <Fine>
            Answers come from Moktubat&apos;s portfolio and profile details. The AI runs on a free tier, so it can occasionally be unavailable; quick answers still work then.
            {" "}Want to reach him directly? <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </Fine>
        </Aside>

        <Chat aria-label="Conversation">
          <Feed data-lenis-prevent>
            <Inner>
              <Welcome>
                <Row>
                  <Avatar $size={32} aria-hidden="true">MJ</Avatar>
                  <Stack>
                    <Bubble>
                      <RichText text={"Hi! I'm Moktubat's AI assistant.\n\nAsk me about Moktubat's projects, technical skills, professional experience, backend development, payment integrations, and technologies."} />
                    </Bubble>
                  </Stack>
                </Row>

                {ready && !chatting && (
                  <section aria-label="Suggested questions">
                    <SideLabel>Suggested questions</SideLabel>
                    <Suggest>
                      {SUGGESTIONS.map((q) => (
                        <Card key={q} type="button" disabled={busy} onClick={() => submit(q)}>
                          <span>{q}</span>
                          <Arrow />
                        </Card>
                      ))}
                    </Suggest>
                  </section>
                )}
              </Welcome>

              {expiredNotice && <Banner role="status">This conversation expired after 30 minutes of inactivity. Start a new one anytime.</Banner>}

              <Log role="log" aria-live="polite" aria-label="Chat messages">
                {messages.map((m, i) => (
                  <MessageView key={m.id} m={m} isLast={i === messages.length - 1} busy={busy} onFaq={answerLocally} />
                ))}
              </Log>
              <div ref={endRef} style={{ scrollMarginBottom: 16 }} />
            </Inner>
          </Feed>

          <Composer>
            <ComposerInner
              onSubmit={(e) => {
                e.preventDefault();
                submit(draft);
              }}
            >
              <Field>
                <textarea
                  ref={taRef}
                  value={draft}
                  rows={1}
                  maxLength={MAX_MESSAGE_CHARS}
                  placeholder="Ask about Moktubat's work…"
                  aria-label="Message to MOKTUBAT_AGENT"
                  enterKeyHint="send"
                  autoComplete="off"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                />
                {busy ? (
                  <SendBtn type="button" onClick={stop} aria-label="Stop generating">
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect width="14" height="14" rx="2" fill="currentColor" /></svg>
                  </SendBtn>
                ) : (
                  <SendBtn type="submit" disabled={!draft.trim()} aria-label="Send message">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </SendBtn>
                )}
              </Field>
              <Hint>
                <span className="kbd">Enter to send · Shift + Enter for a new line</span>
                <span style={{ marginLeft: "auto", color: left < 60 ? ORANGE : undefined }}>
                  {draft.length > 0 ? `${left} left` : "AI can make mistakes"}
                </span>
              </Hint>
            </ComposerInner>
          </Composer>
        </Chat>
      </Main>
    </Screen>
  );
}
