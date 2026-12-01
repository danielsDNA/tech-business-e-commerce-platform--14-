"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { FrameButton } from "@/components/ui/frame-button";

type ServiceOption = { id: string; title: string };

type Props = {
  mode?: "service" | "message";
  services?: ServiceOption[];
  defaultServiceId?: string;
  compact?: boolean;
  title?: string;
};

export function InquiryForm({ mode = "service", services = [], defaultServiceId = "", compact = false, title }: Props) {
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(mode === "service" ? "/api/service-request" : "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.error || "Something went wrong. Please try again or WhatsApp us.");
        return;
      }
      form.reset();
      setSuccess(
        mode === "service"
          ? "Request received. We will confirm availability and send a quotation shortly."
          : "Message sent. Thank you · we reply within one business day.",
      );
    } catch {
      setError("Network error. Check your connection or reach us on WhatsApp.");
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="font-display text-xl">Thank you</h3>
        <p className="max-w-sm text-sm text-muted">{success}</p>
        <button type="button" className="btn btn-outline btn-sm mt-2" onClick={() => setSuccess(null)}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={compact ? "grid gap-4" : "grid gap-4 md:grid-cols-2"}>
      {title ? <h3 className="font-display text-xl md:col-span-2">{title}</h3> : null}
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" required minLength={2} maxLength={120} className="input" placeholder="Jane Nakato" autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone / WhatsApp</label>
        <input id="phone" name="phone" required minLength={7} maxLength={30} className="input" placeholder="+256 7xx xxx xxx" autoComplete="tel" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" placeholder="you@company.com" autoComplete="email" />
      </div>

      {mode === "service" ? (
        <>
          <div>
            <label className="label" htmlFor="serviceId">Service needed</label>
            <select id="serviceId" name="serviceId" defaultValue={defaultServiceId} className="select">
              <option value="">Not sure yet</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="location">Location / site</label>
            <input id="location" name="location" className="input" placeholder="Kampala, Ntinda" />
          </div>
          <div>
            <label className="label" htmlFor="preferredContact">Preferred contact</label>
            <select id="preferredContact" name="preferredContact" className="select">
              <option>WhatsApp</option>
              <option>Phone call</option>
              <option>Email</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="preferredDate">Preferred date</label>
            <input id="preferredDate" name="preferredDate" type="date" className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="budget">Budget guidance (optional)</label>
            <input id="budget" name="budget" className="input" placeholder="e.g. UGX 1.5m to 3m" />
          </div>
        </>
      ) : (
        <div>
          <label className="label" htmlFor="subject">Subject</label>
          <input id="subject" name="subject" className="input" placeholder="How can we help?" />
        </div>
      )}

      <div className={mode === "service" ? "md:col-span-2" : ""}>
        <label className="label" htmlFor="description">
          {mode === "service" ? "Describe the problem or project" : "Message"}
        </label>
        <textarea
          id={mode === "service" ? "description" : "message"}
          name={mode === "service" ? "description" : "message"}
          required
          minLength={10}
          maxLength={3000}
          className="textarea"
          placeholder={mode === "service" ? "Tell us about the site, number of users/devices, current setup and deadlines." : "Tell us what you need."}
        />
      </div>

      {error ? (
        <p className="md:col-span-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger">{error}</p>
      ) : null}

      <div className="md:col-span-2 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="cta-red">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {pending ? "Sending…" : mode === "service" ? "Submit request" : "Send message"}
        </button>
        <p className="text-[11px] text-muted">We never share your details. Reply within one business day.</p>
      </div>
    </form>
  );
}
