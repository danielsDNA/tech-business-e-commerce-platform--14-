"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileImage, Loader2, ShieldCheck, Upload } from "lucide-react";
import { FrameButton } from "@/components/ui/frame-button";

/**
 * Lets a customer attach a screenshot of their mobile money or bank payment to
 * an existing order. Only images are accepted and the file is checked again on
 * the server; payment status is not changed here, it waits for verification.
 */
export function PaymentProofUpload({
  reference,
  phone,
  paymentLabel,
}: {
  reference: string;
  phone: string;
  paymentLabel: string;
}) {
  const [contact, setContact] = useState(phone);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Choose a screenshot of your payment first.");
      return;
    }
    setPending(true);
    setError(null);
    const body = new FormData();
    body.append("reference", reference);
    body.append("contact", contact);
    body.append("note", note);
    body.append("file", file);
    try {
      const response = await fetch("/api/payment-proof", { method: "POST", body });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error || "We could not store that screenshot. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-success/40 bg-success/10 p-5 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
        <p className="mt-2 font-display text-base text-ink">Screenshot received</p>
        <p className="mt-1 text-xs text-muted">
          We will verify your {paymentLabel.toLowerCase()} payment and confirm order {reference} on WhatsApp. You can also check
          progress on the tracking page.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-surface-2/50 p-5 text-left">
      <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted">
        <FileImage className="h-3.5 w-3.5 text-brand-cyan" /> Send payment proof
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Paid by {paymentLabel}? Attach a screenshot of the confirmation message. Images only (JPG, PNG, WEBP or AVIF, up to 5MB),
        so nothing executable can be uploaded.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="proof-contact">Phone or email on the order</label>
          <input
            id="proof-contact"
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            className="input"
            placeholder="+256 7xx xxx xxx"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="proof-note">Payment reference (optional)</label>
          <input
            id="proof-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="input"
            placeholder="e.g. MoMo transaction ID"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-3 flex w-full items-center gap-3 rounded-xl border border-dashed border-line-strong bg-surface/60 px-4 py-3 text-left transition-colors hover:border-brand-cyan"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-brand-cyan">
          <Upload className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs text-ink">{file ? file.name : "Choose a screenshot"}</span>
          <span className="block text-[10px] text-muted">
            {file ? `${(file.size / 1024).toFixed(0)} KB selected` : "JPG, PNG, WEBP or AVIF · max 5MB"}
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(event) => {
          const selected = event.target.files?.[0] ?? null;
          if (selected && !selected.type.startsWith("image/")) {
            setError("Only image screenshots are accepted.");
            setFile(null);
            return;
          }
          setError(null);
          setFile(selected);
        }}
      />

      {error ? <p className="mt-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-[11px] text-danger">{error}</p> : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <FrameButton type="submit" size="sm" disabled={pending}>
          {pending ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading</> : "Submit screenshot"}
        </FrameButton>
        <p className="flex items-center gap-1.5 text-[10px] text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-cyan" /> Verified by our team before dispatch. We never ask for your PIN.
        </p>
      </div>
    </form>
  );
}
