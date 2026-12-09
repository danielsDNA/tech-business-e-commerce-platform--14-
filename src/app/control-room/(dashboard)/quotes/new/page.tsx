import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { designTemplates, messages, serviceRequests } from "@/db/schema";
import { QuoteForm, type QuoteFormValues } from "@/components/admin/quote-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ sourceType?: string; sourceId?: string; error?: string }>;
}) {
  const params = await searchParams;
  const sourceType = params.sourceType === "messages" || params.sourceType === "service-requests" ? params.sourceType : "manual";
  const sourceId = sourceType === "manual" ? "" : params.sourceId ?? "";
  let initial: QuoteFormValues = {
    id: "",
    sourceType,
    sourceId,
    clientName: "",
    companyName: "",
    clientEmail: "",
    clientPhone: "",
    validUntil: "",
    items: [{ description: "Professional services", quantity: 1, unitPrice: 0 }],
    discount: 0,
    tax: 0,
    terms: "",
    notes: "",
  };

  if (sourceId) {
    if (sourceType === "messages") {
      const record = (await db.select().from(messages).where(eq(messages.id, sourceId)).limit(1))[0];
      if (!record) notFound();
      initial = {
        ...initial,
        clientName: record.name,
        clientEmail: record.email,
        clientPhone: record.phone,
        notes: `Source inquiry: ${record.subject}\n${record.message}`,
      };
    } else {
      const record = (await db.select().from(serviceRequests).where(eq(serviceRequests.id, sourceId)).limit(1))[0];
      if (!record) notFound();
      initial = {
        ...initial,
        clientName: record.name,
        clientEmail: record.email,
        clientPhone: record.phone,
        notes: `Source service request: ${record.description}\nLocation: ${record.location}\nBudget: ${record.budget}`,
      };
    }
  }

  const templates = await db
    .select({ id: designTemplates.id, name: designTemplates.name })
    .from(designTemplates)
    .where(eq(designTemplates.type, "quote"))
    .orderBy(asc(designTemplates.name));

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link href="/control-room/quotes" className="text-xs text-muted hover:text-ink">← Quotations</Link>
        <h1 className="display-sm mt-3 text-3xl">Create quotation</h1>
        <p className="mt-1 text-xs text-muted">
          {sourceId ? `Prepared from ${sourceType === "messages" ? "an inquiry" : "a service request"}.` : "Prepare a quotation for a client."}
        </p>
      </div>
      {params.error ? <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{params.error}</p> : null}
      <QuoteForm initial={initial} templates={templates} />
    </div>
  );
}
