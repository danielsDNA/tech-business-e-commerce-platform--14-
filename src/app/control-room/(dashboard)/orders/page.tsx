import type { Metadata } from "next";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { getAdminOrders } from "@/lib/admin-queries";
import { clearPaymentProofAction, updateOrderAction, verifyPaymentAction } from "@/app/control-room/actions";
import { formatDateTime, ORDER_STATUSES, ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { resolvePaymentProofUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: string; saved?: string; error?: string }>;
}) {
  const { q = "", view, saved, error } = await searchParams;
  const [orders, settings] = await Promise.all([getAdminOrders(q), getSettings()]);
  const cash = (amount: number) => formatMoney(amount, settings.brand);
  const selected = view ? orders.find((entry) => entry.order.id === view) : undefined;
  const paymentProofUrl = selected?.order.paymentProofUrl
    ? await resolvePaymentProofUrl(selected.order.paymentProofUrl)
    : "";

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Fulfilment</p>
        <h1 className="display-sm mt-2 text-3xl md:text-4xl">Orders</h1>
        <p className="mt-1.5 max-w-xl text-xs text-muted">
          Update status, verify payments and review delivery details. Cancelling an order returns its items to stock.
        </p>
      </div>

      {saved ? <p className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">Order updated.</p> : null}
      {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{error}</p> : null}

      <form action="/control-room/orders" className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search reference, customer or phone" className="input w-full pl-9 sm:w-80" />
        </div>
        <button type="submit" className="btn btn-outline btn-sm">Search</button>
        {q ? <Link href="/control-room/orders" className="text-[11px] text-muted hover:text-ink">Clear</Link> : null}
      </form>

      {selected ? (
        <div className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Order detail</p>
              <h2 className="font-display text-xl">{selected.order.reference}</h2>
              <p className="text-[11px] text-muted">Placed {formatDateTime(selected.order.createdAt)} · via {selected.order.channel}</p>
            </div>
            <Link href="/control-room/orders" className="text-[11px] text-muted hover:text-ink">Close</Link>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="eyebrow">Customer</p>
                  <p className="mt-1.5 text-sm">{selected.order.customerName}</p>
                  <p className="text-xs text-muted">{selected.order.phone}</p>
                  <p className="text-xs text-muted">{selected.order.email || "No email"}</p>
                </div>
                <div>
                  <p className="eyebrow">Delivery</p>
                  <p className="mt-1.5 text-sm">{selected.order.address}</p>
                  <p className="text-xs text-muted">{selected.order.district}</p>
                  <p className="text-xs text-muted">{selected.order.instructions || "No instructions"}</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
                    <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">Qty</th><th className="px-3 py-2">Unit</th><th className="px-3 py-2">Line</th></tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {selected.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2">{item.name}<span className="ml-1 text-muted">({item.sku})</span></td>
                        <td className="px-3 py-2">{item.quantity}</td>
                        <td className="px-3 py-2">{cash(item.unitPrice)}</td>
                        <td className="px-3 py-2">{cash(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span className="text-muted">Subtotal {cash(selected.order.subtotal)} · Delivery {selected.order.deliveryFee === 0 ? "free" : cash(selected.order.deliveryFee)}</span>
                <span className="font-display text-base">{cash(selected.order.total)}</span>
              </div>

              <div>
                <p className="eyebrow">Status history</p>
                <ol className="mt-2 space-y-1.5 text-xs">
                  {selected.history.map((entry) => (
                    <li key={entry.id} className="flex flex-wrap gap-2 text-muted">
                      <span className="text-ink">{ORDER_STATUS_LABELS[entry.status] ?? entry.status}</span>
                      <span>{entry.note}</span>
                      <span className="ml-auto">{formatDateTime(entry.createdAt)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-line p-4">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted">
                  <ShieldCheck className="h-3 w-3 text-accent" /> Payment screenshot
                </p>
                {selected.order.paymentProofUrl ? (
                  <div className="mt-3 space-y-2">
                    <a href={paymentProofUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={paymentProofUrl} alt={`Payment proof for ${selected.order.reference}`} className="max-h-64 w-full object-contain bg-surface-2" />
                    </a>
                    <p className="text-[11px] text-muted">
                      Sent {formatDateTime(selected.order.paymentProofUploadedAt)}
                      {selected.order.paymentProofNote ? ` · ${selected.order.paymentProofNote}` : ""}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <form action={verifyPaymentAction}>
                        <input type="hidden" name="orderId" value={selected.order.id} />
                        <input type="hidden" name="reference" value={selected.order.reference} />
                        <button type="submit" className="btn btn-primary btn-sm">Verify & mark paid</button>
                      </form>
                      <form action={clearPaymentProofAction}>
                        <input type="hidden" name="orderId" value={selected.order.id} />
                        <button type="submit" className="btn btn-ghost btn-sm">Reject screenshot</button>
                      </form>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] text-muted">
                    No screenshot yet. The customer uploads one after confirming the order on WhatsApp; it appears here for verification.
                  </p>
                )}
              </div>

              <form action={updateOrderAction} className="rounded-xl border border-line p-4">
                <input type="hidden" name="orderId" value={selected.order.id} />
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Update order</p>
                <div className="mt-3">
                  <label className="label" htmlFor="status">Fulfilment status</label>
                  <select id="status" name="status" defaultValue={selected.order.status} className="select">
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>{ORDER_STATUS_LABELS[status] ?? status}</option>
                    ))}
                  </select>
                </div>
                <div className="mt-3">
                  <label className="label" htmlFor="paymentStatus">Payment status</label>
                  <select id="paymentStatus" name="paymentStatus" defaultValue={selected.order.paymentStatus} className="select">
                    <option value="unpaid">Unpaid</option>
                    <option value="partially_paid">Partially paid</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
                <div className="mt-3">
                  <label className="label" htmlFor="adminNotes">Internal notes</label>
                  <textarea id="adminNotes" name="adminNotes" defaultValue={selected.order.adminNotes} className="textarea" rows={3} />
                </div>
                <button type="submit" className="btn btn-primary btn-sm mt-3 w-full">Save order</button>
              </form>

              <form action={verifyPaymentAction} className="rounded-xl border border-line p-4">
                <input type="hidden" name="orderId" value={selected.order.id} />
                <input type="hidden" name="reference" value={selected.order.reference} />
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted">
                  <ShieldCheck className="h-3 w-3 text-accent" /> Verified payment
                </p>
                <p className="mt-2 text-[11px] text-muted">
                  Only use this after confirming the mobile money or bank reference in your provider statement.
                </p>
                <button type="submit" className="btn btn-outline btn-sm mt-3 w-full">Mark as paid & processing</button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
              <tr>
                <th className="px-3 py-2.5">Reference</th>
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Phone</th>
                <th className="px-3 py-2.5">Total</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Placed</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map(({ order }) => (
                <tr key={order.id} className="hover:bg-surface-2/30">
                  <td className="whitespace-nowrap px-3 py-2.5">{order.reference}</td>
                  <td className="px-3 py-2.5">{order.customerName}</td>
                  <td className="px-3 py-2.5 text-muted">{order.phone}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">{cash(order.total)}</td>
                  <td className="px-3 py-2.5"><span className={`badge badge-${orderStatusTone(order.paymentStatus)}`}>{ORDER_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}</span></td>
                  <td className="px-3 py-2.5"><span className={`badge badge-${orderStatusTone(order.status)}`}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</span></td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-muted">{formatDateTime(order.createdAt)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <Link href={`/control-room/orders?view=${order.id}`} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-accent hover:text-accent">Open</Link>
                  </td>
                </tr>
              ))}
              {!orders.length ? <tr><td colSpan={8} className="px-4 py-12 text-center text-muted">No orders yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
