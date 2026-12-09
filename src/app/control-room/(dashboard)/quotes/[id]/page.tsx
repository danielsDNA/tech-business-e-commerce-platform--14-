import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { designTemplates, quotes } from "@/db/schema";
import { QuoteForm } from "@/components/admin/quote-form";
import { QuotePdfActions } from "@/components/admin/quote-pdf-actions";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { designConfigSchema, defaultDesign, isDesignTheme } from "@/lib/designs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function QuoteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string; error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const quote = (await db.select().from(quotes).where(eq(quotes.id, id)).limit(1))[0];
  if (!quote) notFound();
  const editing = query.edit === "1";
  const [settings, templates] = await Promise.all([
    getSettings(),
    db.select({ id: designTemplates.id, name: designTemplates.name }).from(designTemplates).where(eq(designTemplates.type, "quote")).orderBy(asc(designTemplates.name)),
  ]);
  const theme = isDesignTheme(quote.theme) ? quote.theme : "modern-corporate";
  const parsedDesign = designConfigSchema.safeParse(quote.design);
  const design = parsedDesign.success ? parsedDesign.data : defaultDesign("quote", theme);
  const sourceType: "manual" | "messages" | "service-requests" =
    quote.sourceType === "messages" || quote.sourceType === "service-requests" ? quote.sourceType : "manual";
  const initial = {
    id: quote.id,
    sourceType,
    sourceId: sourceType === "manual" ? "" : quote.sourceId ?? "",
    clientName: quote.clientName,
    companyName: quote.companyName,
    clientEmail: quote.clientEmail,
    clientPhone: quote.clientPhone,
    validUntil: quote.validUntil ?? "",
    items: quote.items,
    discount: quote.discount,
    tax: quote.tax,
    terms: quote.terms,
    notes: quote.notes,
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/control-room/quotes" className="text-xs text-muted hover:text-ink">← Quotations</Link>
          <p className="eyebrow mt-3">Quotation {quote.reference}</p>
          <h1 className="display-sm mt-1 text-3xl">{quote.clientName}</h1>
          <p className="mt-1 text-xs text-muted">{quote.companyName || quote.clientEmail} · <span className="capitalize">{quote.status}</span></p>
        </div>
        {!editing ? <Link href={`/control-room/quotes/${quote.id}?edit=1`} className="btn btn-outline btn-sm">Edit quotation</Link> : null}
      </div>
      {query.error ? <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{query.error}</p> : null}

      {editing ? (
        <QuoteForm initial={initial} templates={templates} />
      ) : (
        <section className="card space-y-4 p-5">
          <div className="flex flex-wrap justify-between gap-3 text-xs">
            <p><span className="text-muted">Prepared for:</span> {quote.clientName} · {quote.clientEmail}</p>
            <p><span className="text-muted">Total:</span> <strong>{formatMoney(quote.total, settings.brand)}</strong></p>
          </div>
          <QuotePdfActions
            quote={{
              id: quote.id,
              reference: quote.reference,
              clientName: quote.clientName,
              companyName: quote.companyName,
              clientEmail: quote.clientEmail,
              clientPhone: quote.clientPhone,
              items: quote.items,
              subtotal: quote.subtotal,
              discount: quote.discount,
              tax: quote.tax,
              total: quote.total,
              validUntil: quote.validUntil,
              terms: quote.terms,
            }}
            design={design}
            brand={settings.brand}
            alreadySent={quote.status === "sent"}
          />
        </section>
      )}
    </div>
  );
}
