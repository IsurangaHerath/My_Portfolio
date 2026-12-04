import { useState, useRef, useEffect, useCallback, FormEvent, ReactNode } from 'react';
import { EVENTS, onEvent } from '../lib/events';
import { track } from '../lib/analytics';

// Set VITE_CHAT_API in .env to change the backend (defaults to the Render service).
const CHAT_API: string =
  (import.meta.env.VITE_CHAT_API as string | undefined) ?? 'https://isuranga-chatbot.onrender.com';

const WELCOME =
  "Hi there! 👋 I'm Isuranga's AI Portfolio Assistant.\n\n" +
  "I can help you explore Isuranga's background, technical skills, projects, education, research interests and professional journey.\n\n" +
  'What would you like to know?';
const STARTERS = [
  'Tell me about Isuranga.',
  'Explore his projects.',
  'What are his technical skills?',
  'Tell me about his education.',
];
const STORAGE_KEY = 'ih-chat-v2';
const TIMEOUT_MS = 45000; // the free Render instance can take ~30 s to wake up
const MAX_INPUT = 500;
const HISTORY_TURNS = 8;
const WARMUP_DELAY_MS = 2500; // ping the backend shortly after page load so it is awake by the time someone chats
const WARMUP_TIMEOUT_MS = 60000;

type ServerStatus = 'waking' | 'ready' | 'offline';

type Option = { label: string; message: string };
type Msg = {
  role: 'user' | 'bot';
  text: string;
  images?: string[];
  options?: Option[];
  error?: boolean;
  retry?: string;
};
type Saved = { messages: Msg[]; state: Record<string, unknown> };

const welcomeMsg = (): Msg => ({
  role: 'bot',
  text: WELCOME,
  options: STARTERS.map((s) => ({ label: s, message: s })),
});

// The conversation survives page navigation/reloads for this browser tab only.
function loadSaved(): Saved {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null') as Saved | null;
    if (data && Array.isArray(data.messages) && data.messages.length) return data;
  } catch {
    /* ignore corrupt storage */
  }
  return { messages: [welcomeMsg()], state: {} };
}

// ---------- tiny, safe Markdown renderer: **bold**, *italic*, `code`, links, "- " lists ----------
// Builds React elements (no innerHTML), so replies can never inject HTML.

const INLINE_RE =
  /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<]+[^\s<.,;:!?)]|[\w.+-]+@[\w-]+\.[a-z]{2,})/g;

function inline(text: string, key: string): ReactNode[] {
  return text.split(INLINE_RE).map((part, i) => {
    const k = `${key}-${i}`;
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={k} className="ihc-code">{part.slice(1, -1)}</code>;
    const md = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (md) return <a key={k} href={md[2]} target="_blank" rel="noopener noreferrer">{md[1]}</a>;
    if (/^https?:\/\//.test(part)) return <a key={k} href={part} target="_blank" rel="noopener noreferrer">{part}</a>;
    if (/^[\w.+-]+@[\w-]+\.[a-z]{2,}$/.test(part)) return <a key={k} href={`mailto:${part}`}>{part}</a>;
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={k}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flushPara = () => {
    if (!para.length) return;
    const id = `p${blocks.length}`;
    blocks.push(
      <p key={id}>
        {para.map((line, i) => (
          <span key={i}>
            {i > 0 && <br />}
            {inline(line, `${id}-${i}`)}
          </span>
        ))}
      </p>,
    );
    para = [];
  };
  const flushList = () => {
    if (!list.length) return;
    const id = `u${blocks.length}`;
    blocks.push(<ul key={id}>{list.map((item, i) => <li key={i}>{inline(item, `${id}-${i}`)}</li>)}</ul>);
    list = [];
  };
  for (const line of text.split('\n')) {
    const bullet = line.match(/^\s*[-•]\s+(.*)$/);
    if (bullet) {
      flushPara();
      list.push(bullet[1]);
    } else if (!line.trim()) {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return <div className="ihc-md">{blocks}</div>;
}

// ------------------------------------------------------------------------------------------------

export function ChatWidget() {
  const [initial] = useState(loadSaved);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(initial.messages);
  const chatState = useRef<Record<string, unknown>>(initial.state);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<ServerStatus>('waking');
  const warming = useRef(false);

  // Render free instances sleep when idle. Any request wakes them, so fire a cheap no-cors GET
  // (the opaque response is enough to know the server answered).
  const warmUp = useCallback(() => {
    if (warming.current) return;
    warming.current = true;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), WARMUP_TIMEOUT_MS);
    fetch(CHAT_API, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
      .then(() => setStatus('ready'))
      .catch(() => setStatus((s) => (s === 'ready' ? s : 'offline')))
      .finally(() => {
        window.clearTimeout(timer);
        warming.current = false;
      });
  }, []);

  useEffect(() => {
    const t = window.setTimeout(warmUp, WARMUP_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [warmUp]);

  // Opened from the hero button or the command palette
  useEffect(
    () =>
      onEvent(EVENTS.openChat, () => {
        track('chat_open', { from: 'shortcut' });
        setOpen(true);
      }),
    [],
  );

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-40), state: chatState.current }));
    } catch {
      /* storage full or disabled */
    }
  }, [messages]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    // Ignore Esc already handled by the command palette or a dialog
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !e.defaultPrevented && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Recent turns (without the welcome and error bubbles) so the backend can resolve "it", "that project"...
  function recentHistory() {
    return messages
      .slice(1)
      .filter((m) => !m.error)
      .slice(-HISTORY_TURNS)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
  }

  async function sendText(raw: string, isRetry = false) {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text || busy) return;
    setInput('');
    const history = recentHistory();
    // A retry replaces the error bubble; the user's message is already shown.
    setMessages((m) => (isRetry ? m.slice(0, -1) : [...m, { role: 'user', text }]));
    setBusy(true);
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    const slowTimer = window.setTimeout(() => setSlow(true), 6000);
    try {
      const res = await fetch(`${CHAT_API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, state: chatState.current, history }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Request failed');
      chatState.current = data.state ?? {};
      setStatus('ready');
      setMessages((m) => [...m, { role: 'bot', text: data.reply, images: data.images ?? [], options: data.options ?? [] }]);
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      const serverMsg = err instanceof Error && !['Failed to fetch', 'Request failed'].includes(err.message) ? err.message : '';
      const msg = aborted
        ? 'The assistant is taking too long to respond. Please try again.'
        : serverMsg || 'Sorry, the chat service is not reachable right now.';
      setMessages((m) => [...m, { role: 'bot', text: msg, error: true, retry: text }]);
    } finally {
      window.clearTimeout(timer);
      window.clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    sendText(input);
  }

  function newChat() {
    chatState.current = {};
    setMessages([welcomeMsg()]);
    setInput('');
    inputRef.current?.focus();
  }

  const last = messages.length - 1;
  const canSend = !busy && !!input.trim();

  return (
    <>
      <style>{`
        :root { --chat-dark: #F4F4F5; --chat-on-dark: #000000; }
        .dark { --chat-dark: #262626; --chat-on-dark: #FFFFFF; }
        .chat-input::placeholder { color: var(--chat-on-dark); opacity: .7; }
        .ihc-panel { position: fixed; right: 20px; bottom: 90px; z-index: 1001; display: flex; flex-direction: column;
          max-width: calc(100vw - 40px); max-height: calc(100vh - 110px); border-radius: 16px; background: #FFFFFF;
          color: #000000; box-shadow: 0 8px 30px rgba(0,0,0,.25); overflow: hidden; font-family: system-ui, sans-serif;
          font-size: 14px; animation: ihc-pop .18s ease-out; }
        .ihc-hbtn { width: 28px; height: 28px; border-radius: 8px; border: 1px solid #000; background: #FFF; color: #000;
          cursor: pointer; font-size: 15px; line-height: 1; padding: 0; display: flex; align-items: center; justify-content: center; }
        .ihc-hbtn:hover, .ihc-chip:hover { background: #F3F4F6; }
        .ihc-hbtn:disabled { opacity: .4; cursor: default; }
        .ihc-row { display: flex; flex-direction: column; max-width: 88%; animation: ihc-in .2s ease-out; }
        .ihc-bubble { padding: 9px 13px; border-radius: 16px; word-break: break-word; line-height: 1.45; }
        .ihc-user { align-self: flex-end; align-items: flex-end; }
        .ihc-user .ihc-bubble { background: #000; color: #FFF; border-bottom-right-radius: 4px; white-space: pre-wrap; }
        .ihc-bot { align-self: flex-start; }
        .ihc-bot .ihc-bubble { background: var(--chat-dark); color: var(--chat-on-dark); border-bottom-left-radius: 4px; }
        .ihc-err .ihc-bubble { background: #FEE2E2; color: #7F1D1D; }
        .ihc-md p { margin: 0 0 6px; } .ihc-md p:last-child { margin-bottom: 0; }
        .ihc-md ul { margin: 2px 0 6px; padding-left: 18px; list-style: disc; } .ihc-md ul:last-child { margin-bottom: 0; }
        .ihc-md li { margin: 2px 0; }
        .ihc-md a { color: inherit; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; }
        .ihc-code { font-family: ui-monospace, monospace; font-size: 12.5px; background: rgba(0,0,0,.08); padding: 1px 4px; border-radius: 4px; }
        .ihc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
        .ihc-chip { padding: 6px 11px; border-radius: 999px; border: 1px solid #D1D5DB; background: #FFF; color: #000;
          font-size: 12.5px; cursor: pointer; text-align: left; line-height: 1.3; }
        .ihc-chip:focus-visible, .ihc-hbtn:focus-visible { outline: 2px solid #000; outline-offset: 1px; }
        .ihc-typing { display: inline-flex; gap: 4px; padding: 12px 14px; }
        .ihc-typing span { width: 7px; height: 7px; border-radius: 50%; background: currentColor; opacity: .4; animation: ihc-dot 1.2s infinite; }
        .ihc-typing span:nth-child(2) { animation-delay: .15s; } .ihc-typing span:nth-child(3) { animation-delay: .3s; }
        @keyframes ihc-dot { 0%, 60%, 100% { transform: translateY(0); opacity: .4; } 30% { transform: translateY(-4px); opacity: 1; } }
        @keyframes ihc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes ihc-pop { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
        .ihc-status-pulse { animation: ihc-blink 1.4s ease-in-out infinite; }
        @keyframes ihc-blink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
        @media (prefers-reduced-motion: reduce) { .ihc-row, .ihc-panel, .ihc-typing span, .ihc-status-pulse { animation: none; } }
        @media (max-width: 480px) {
          .ihc-panel { inset: 0; width: 100vw !important; height: 100dvh !important; max-width: none; max-height: none; border-radius: 0; }
          .ihc-expand { display: none !important; }
        }
      `}</style>
      <div
        style={{
          position: 'fixed', right: 20, bottom: 20, zIndex: 1000,
          display: 'flex', alignItems: 'center',
          filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.25))',
        }}
      >
        <button
          onClick={() => {
            if (!open) track('chat_open', { from: 'launcher' });
            setOpen((o) => !o);
          }}
          onMouseEnter={() => status !== 'ready' && warmUp()}
          onFocus={() => status !== 'ready' && warmUp()}
          aria-label={open ? 'Close chat' : 'Open chat'}
          aria-expanded={open}
          title="Chat with my AI assistant"
          style={{
            width: 56, height: 56, borderRadius: '50%', border: 'none',
            background: '#fff', color: '#000', fontSize: 24, cursor: 'pointer',
            margin: 0, padding: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {open ? (
            '×'
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div
          className="ihc-panel"
          role="dialog"
          aria-label="Isuranga's AI assistant"
          style={{ width: expanded ? '46vw' : 360, height: expanded ? '78vh' : 540 }}
        >
          <div style={{ padding: '10px 12px', borderBottom: '3px solid #000', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div aria-hidden="true" style={{ width: 34, height: 34, borderRadius: '50%', background: '#000', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
              IH
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Isuranga's AI Assistant</div>
              <div style={{ fontSize: 12, opacity: 0.75, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  aria-hidden="true"
                  className={status === 'waking' ? 'ihc-status-pulse' : undefined}
                  style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: status === 'ready' ? '#16a34a' : status === 'waking' ? '#d97706' : '#9ca3af' }}
                />
                {busy
                  ? 'Typing…'
                  : status === 'ready'
                    ? 'Online · Ask me about my work'
                    : status === 'waking'
                      ? 'Waking up · first reply may take ~30 s'
                      : 'Server unreachable · try again shortly'}
              </div>
            </div>
            <span style={{ display: 'flex', gap: 6 }}>
              <button className="ihc-hbtn" onClick={newChat} disabled={busy} aria-label="Start a new chat" title="New chat">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                className="ihc-hbtn ihc-expand"
                onClick={() => setExpanded((e) => !e)}
                aria-label={expanded ? 'Restore chat size' : 'Maximize chat'}
                title={expanded ? 'Restore' : 'Maximize'}
              >
                {expanded ? '⤡' : '⤢'}
              </button>
              <button className="ihc-hbtn" onClick={() => setOpen(false)} aria-label="Close chat" title="Close" style={{ fontSize: 18 }}>
                ×
              </button>
            </span>
          </div>

          <div
            ref={listRef}
            aria-live="polite"
            style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF' }}
          >
            {messages.map((m, i) => (
              <div key={i} className={`ihc-row ${m.role === 'user' ? 'ihc-user' : 'ihc-bot'}${m.error ? ' ihc-err' : ''}`}>
                <div className="ihc-bubble">{m.role === 'bot' ? <Markdown text={m.text} /> : m.text}</div>
                {m.images?.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                    <img src={src} alt="Certificate" loading="lazy"
                      style={{ width: '100%', marginTop: 6, borderRadius: 10, border: '1px solid #E5E7EB' }} />
                  </a>
                ))}
                {i === last && !busy && m.error && m.retry && (
                  <div className="ihc-chips">
                    <button type="button" className="ihc-chip" onClick={() => sendText(m.retry!, true)}>↻ Try again</button>
                  </div>
                )}
                {i === last && !busy && !!m.options?.length && (
                  <div className="ihc-chips" role="group" aria-label="Suggested questions">
                    {m.options.map((o) => (
                      <button key={o.label} type="button" className="ihc-chip" onClick={() => sendText(o.message)}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="ihc-row ihc-bot" aria-label="Assistant is typing">
                <div className="ihc-bubble" style={{ padding: 0 }}>
                  <span className="ihc-typing"><span /><span /><span /></span>
                </div>
                {slow && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>Waking up the server, this can take a few seconds…</div>}
              </div>
            )}
          </div>

          <form onSubmit={send} style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--border)' }}>
            <input
              ref={inputRef}
              className="chat-input"
              aria-label="Chat message"
              value={input}
              maxLength={MAX_INPUT}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about my skills, projects…"
              style={{ flex: 1, minWidth: 0, padding: '9px 12px', borderRadius: 10, border: '1px solid var(--chat-dark)', background: 'var(--chat-dark)', color: 'var(--chat-on-dark)', fontSize: 14 }}
            />
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#000', color: '#FFF', cursor: canSend ? 'pointer' : 'default', opacity: canSend ? 1 : 0.5 }}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
