"use client";

import { saveQuoteAction } from "@/app/control-room/actions";
import Link from "next/link";

export type QuoteTemplateOption = { id: string; name: string };
export type QuoteFormValues = {
  id: string;
  sourceType: "manual" | "messages" | "service-requests";
  sourceId: string;
  clientName: string;
  companyName: string;
  clientEmail: string;
  clientPhone: string;
  validUntil: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  discount: number;
  tax: number;
  terms: string;
  notes: string;
};

export function QuoteForm({
  initial,
  templates,
}: {
  initial: QuoteFormValues;
  templates: QuoteTemplateOption[];
}) {
  return (
    <form action={saveQuoteAction} className="card space-y-5 p-5">
      <input type="hidden" name="quoteId" value={initial.id} />
      <input type="hidden" name="sourceType" value={initial.sourceType} />
      <input type="hidden" name="sourceId" value={initial.sourceId} />
      <div className="grid gap-3 md:grid-cols-2">
        <label><span className="label">Client name</span><input name="clientName" required maxLength={120} defaultValue={initial.clientName} className="input" /></label>
        <label><span className="label">Company name</span><input name="companyName" maxLength={160} defaultValue={initial.companyName} className="input" /></label>
        <label><span className="label">Client email</span><input name="clientEmail" type="email" required maxLength={180} defaultValue={initial.clientEmail} className="input" /></label>
        <label><span className="label">Phone</span><input name="clientPhone" maxLength={40} defaultValue={initial.clientPhone} className="input" /></label>
        <label><span className="label">Valid until</span><input name="validUntil" type="date" defaultValue={initial.validUntil} className="input" /></label>
        <label>
          <span className="label">Quotation design template</span>
          <select name="templateId" className="select">
            <option value="">Modern Corporate default</option>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
        </label>
        <label className="md:col-span-2">
          <span className="label">Line items (one per line: Description | Quantity | Unit price in UGX)</span>
          <textarea
            name="items"
            required
            rows={5}
            className="textarea font-mono text-xs"
            defaultValue={initial.items.map((item) => `${item.description} | ${item.quantity} | ${item.unitPrice}`).join("\n")}
            placeholder={"Network installation | 1 | 150000"}
          />
          <span className="mt-1 block text-[10px] text-muted">The subtotal is calculated from quantity × unit price. Use up to 30 lines.</span>
        </label>
        <label><span className="label">Discount (UGX)</span><input name="discount" type="number" min={0} step={1} defaultValue={initial.discount} className="input" /></label>
        <label><span className="label">Tax (UGX)</span><input name="tax" type="number" min={0} step={1} defaultValue={initial.tax} className="input" /></label>
        <label className="md:col-span-2"><span className="label">Terms</span><textarea name="terms" rows={3} maxLength={3000} className="textarea" defaultValue={initial.terms || "This quotation is valid until the date shown above. Work begins after written approval and agreed payment."} /></label>
        <label className="md:col-span-2"><span className="label">Internal notes (not shown to client)</span><textarea name="notes" rows={2} maxLength={3000} defaultValue={initial.notes} className="textarea" /></label>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm">Save draft quotation</button>
        <Link href="/control-room/designs?type=quote" className="btn btn-outline btn-sm">Edit design themes</Link>
      </div>
    </form>
  );
}
