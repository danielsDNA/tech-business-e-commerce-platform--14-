import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { quotes } from "@/db/schema";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function QuotesPage() {
  const [rows, settings] = await Promise.all([
    db.select().from(quotes).orderBy(desc(quotes.createdAt)).limit(200),
    getSettings(),
  ]);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Client documents</p>
          <h1 className="display-sm mt-2 text-3xl md:text-4xl">Quotations</h1>
          <p className="mt-1.5 text-xs text-muted">Create drafts manually or from a client request, then download or email a PDF.</p>
        </div>
        <Link href="/control-room/quotes/new" className="btn btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> New quotation</Link>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
              <tr><th className="px-3 py-2.5">Reference</th><th className="px-3 py-2.5">Client</th><th className="px-3 py-2.5">Total</th><th className="px-3 py-2.5">Valid until</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Created</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((quote) => (
                <tr key={quote.id} className="hover:bg-surface-2/30">
                  <td className="whitespace-nowrap px-3 py-2.5 font-medium">{quote.reference}</td>
                  <td className="px-3 py-2.5">{quote.clientName}<span className="block text-[10px] text-muted">{quote.companyName || quote.clientEmail}</span></td>
                  <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(quote.total, settings.brand)}</td>
                  <td className="px-3 py-2.5 text-muted">{quote.validUntil ? formatDate(quote.validUntil) : "—"}</td>
                  <td className="px-3 py-2.5"><span className={`badge ${quote.status === "sent" ? "badge-success" : "badge-neutral"}`}>{quote.status}</span></td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-muted">{formatDate(quote.createdAt)}</td>
                  <td className="px-3 py-2.5 text-right"><Link href={`/control-room/quotes/${quote.id}`} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-accent hover:text-accent">Open</Link></td>
                </tr>
              ))}
              {!rows.length ? <tr><td colSpan={7} className="px-4 py-12 text-center text-muted">No quotations yet. Create a draft to get started.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
