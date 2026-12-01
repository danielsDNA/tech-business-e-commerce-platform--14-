"use client";

import { useState } from "react";
import { Check, Loader2, Mail } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "pending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("pending");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error || "We could not subscribe that address.");
        return;
      }
      setState("done");
      setEmail("");
      setMessage("You are subscribed. Welcome aboard.");
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c8a9c]" />
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            aria-label="Email address for updates"
            className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-[#7c8a9c] focus:border-brand-cyan focus:outline-none"
          />
        </div>
        <button type="submit" disabled={state === "pending"} className="cta-red cta-red--sm shrink-0">
          {state === "pending" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : state === "done" ? <Check className="h-3.5 w-3.5" /> : null}
          {state === "done" ? "Subscribed" : "Subscribe"}
        </button>
      </div>
      {message ? <p className={`mt-2 text-[11px] ${state === "error" ? "text-[#ff9aa0]" : "text-[#8ef5c0]"}`}>{message}</p> : null}
    </form>
  );
}
