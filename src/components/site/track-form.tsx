"use client";

import { useState } from "react";
import { Loader2, PackageSearch } from "lucide-react";
import { formatDateTime, ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/utils";
import { useMoney } from "@/components/money-provider";

type TrackedOrder = {
  reference: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
};

type TrackedItem = { name: string; quantity: number; unitPrice: number; lineTotal: number };
type HistoryEntry = { status: string; note: string; createdAt: string };

export function TrackForm({ initialReference = "" }: { initialReference?: string }) {
  const [pending, setPending] = useState(false);
  const { money } = useMoney();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ order: TrackedOrder; items: TrackedItem[]; history: HistoryEntry[] } | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setResult(null);
        setError(payload.error || "We could not find that order.");
        return;
      }
      setResult(payload);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={onSubmit} className="card grid gap-4 p-6">
        <h2 className="font-display text-lg">Look up an order</h2>
        <div>
          <label className="label" htmlFor="reference">Order reference</label>
          <input id="reference" name="reference" required defaultValue={initialReference} className="input" placeholder="DMP-XXXXXX" />
        </div>
        <div>
          <label className="label" htmlFor="contact">Phone or email used at checkout</label>
          <input id="contact" name="contact" required className="input" placeholder="+256 7xx xxx xxx" />
        </div>
        {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="cta-red">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />}
          {pending ? "Checking…" : "Track order"}
        </button>
      </form>

      {result ? (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div>
              <p className="eyebrow">Order</p>
              <p className="font-display text-lg">{result.order.reference}</p>
              <p className="mt-0.5 text-[11px] text-muted">Placed {formatDateTime(result.order.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`badge badge-${orderStatusTone(result.order.status)}`}>{ORDER_STATUS_LABELS[result.order.status] ?? result.order.status}</span>
              <span className={`badge badge-${orderStatusTone(result.order.paymentStatus)}`}>Payment: {ORDER_STATUS_LABELS[result.order.paymentStatus] ?? result.order.paymentStatus}</span>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:grid-cols-2">
            <div>
              <p className="eyebrow">Delivering to</p>
              <p className="mt-2 text-sm">{result.order.customerName}</p>
              <p className="text-xs text-muted">{result.order.address}, {result.order.district}</p>
              <p className="text-xs text-muted">{result.order.phone}</p>
            </div>
            <div>
              <p className="eyebrow">Payment</p>
              <p className="mt-2 text-sm capitalize">{result.order.paymentMethod.replace(/_/g, " ")}</p>
              <p className="text-xs text-muted">Total {money(result.order.total)} · delivery {result.order.deliveryFee === 0 ? "free" : money(result.order.deliveryFee)}</p>
            </div>
          </div>

          <div className="border-t border-line p-5">
            <p className="eyebrow">Items</p>
            <ul className="mt-3 divide-y divide-line">
              {result.items.map((item, index) => (
                <li key={`${item.name}-${index}`} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>{item.name} <span className="text-muted">× {item.quantity}</span></span>
                  <span>{money(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-line p-5">
            <p className="eyebrow">Status history</p>
            <ol className="mt-4 space-y-4">
              {result.history.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="relative flex gap-3 pl-1">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <div>
                    <p className="text-sm">{ORDER_STATUS_LABELS[entry.status] ?? entry.status}</p>
                    <p className="text-[11px] text-muted">{entry.note || "Status updated"} · {formatDateTime(entry.createdAt)}</p>
                  </div>
                </li>
              ))}
              {!result.history.length ? <li className="text-xs text-muted">No updates recorded yet.</li> : null}
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  );
}
