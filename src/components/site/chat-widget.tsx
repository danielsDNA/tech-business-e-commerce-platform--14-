"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquareText, Send, X } from "lucide-react";
import { WhatsAppGlyph } from "@/components/brand/social-icons";
import { whatsappLink } from "@/lib/utils";

type ChatSettings = {
  enabled: boolean;
  title: string;
  subtitle: string;
  greeting: string;
  placeholder: string;
  fallback: string;
  whatsappLabel: string;
  quickReplies: string[];
};

type Message = { role: "user" | "bot"; text: string; source?: string };

/**
 * Floating FAQ chatbot. Answers come from the owner's FAQ list via /api/chat.
 * Small screens get a full-width sheet; the panel is keyboard accessible.
 */
export function ChatWidget({
  settings,
  whatsapp,
  brandName,
}: {
  settings: ChatSettings;
  whatsapp: string;
  brandName: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([{ role: "bot", text: settings.greeting }]);
  const [suggestions, setSuggestions] = useState<string[]>(settings.quickReplies);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  if (!settings.enabled) return null;

  async function ask(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");
    setPending(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        answer?: string;
        source?: string | null;
        suggestions?: string[];
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setMessages((current) => [...current, { role: "bot", text: data.error || settings.fallback }]);
        return;
      }
      setMessages((current) => [
        ...current,
        { role: "bot", text: data.answer || settings.fallback, source: data.source ?? undefined },
      ]);
      setSuggestions((data.suggestions ?? []).length ? (data.suggestions as string[]) : settings.quickReplies);
    } catch {
      setMessages((current) => [...current, { role: "bot", text: settings.fallback }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? "Close the assistant" : "Ask me a question"}
        className={`chat-fab fixed bottom-5 left-5 flex items-center gap-2 ${open ? "is-open" : ""}`}
      >
        <span className="chat-fab__burst" aria-hidden="true" />
        <span className="chat-fab__icon">
          {open ? <X className="h-[18px] w-[18px]" /> : <MessageSquareText className="h-[18px] w-[18px]" />}
        </span>
        {!open ? <span className="chat-fab__label">Ask Me</span> : <span className="chat-fab__label">Close</span>}
        {!open ? <span className="chat-fab__pulse" aria-hidden="true" /> : null}
      </button>

      {open ? <div className="popup-veil" onClick={() => setOpen(false)} aria-hidden="true" /> : null}

      {open ? (
        <div
          id="chat-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label={settings.title}
          className="chat-panel fixed bottom-20 left-4 right-4 z-50 flex max-h-[70vh] flex-col overflow-hidden border border-line bg-surface shadow-[0_30px_70px_-30px_rgba(0,0,0,0.85)] sm:right-auto sm:w-[380px]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line bg-surface-2 px-4 py-3">
            <div>
              <p className="font-display text-sm font-semibold text-ink">{settings.title}</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{settings.subtitle}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted hover:text-ink">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-lg rounded-br-none bg-brand-red px-3 py-2 text-[12.5px] leading-relaxed text-white"
                      : "max-w-[88%] rounded-lg rounded-bl-none border border-line bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-ink"
                  }
                >
                  {message.text}
                  {message.source ? <span className="mt-1 block text-[10px] text-muted">Source: {message.source}</span> : null}
                </div>
              </div>
            ))}
            {pending ? (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-3 py-2">
                  <span className="chat-dot" /><span className="chat-dot" /><span className="chat-dot" />
                </div>
              </div>
            ) : null}

            {suggestions.length ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.slice(0, 4).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void ask(suggestion)}
                    className="rounded-md border border-line px-2 py-1 text-[11px] text-muted transition-colors hover:border-brand-red hover:text-ink"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(input);
            }}
            className="border-t border-line p-3"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={settings.placeholder}
                aria-label="Your question"
                maxLength={400}
                className="input !rounded-md !py-2 text-[12.5px]"
              />
              <button type="submit" disabled={pending} aria-label="Send question" className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-red text-white disabled:opacity-50">
                <Send className="h-4 w-4" />
              </button>
            </div>
            <a
              href={whatsappLink(whatsapp, `Hello ${brandName}, I have a question from the website chat.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-ink"
            >
              <WhatsAppGlyph className="h-3.5 w-3.5 text-[#25D366]" /> {settings.whatsappLabel}
            </a>
          </form>
        </div>
      ) : null}
    </>
  );
}
