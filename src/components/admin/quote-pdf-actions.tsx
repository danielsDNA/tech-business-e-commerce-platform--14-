"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { formatMoney, type MoneyConfig } from "@/lib/money";
import type { DesignConfig } from "@/lib/designs";

/* eslint-disable @next/next/no-img-element */
type QuoteDocumentData = {
  id: string;
  reference: string;
  clientName: string;
  companyName: string;
  clientEmail: string;
  clientPhone: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  validUntil: string | null;
  terms: string;
};

function QuoteDocument({
  quote,
  design,
  brand,
}: {
  quote: QuoteDocumentData;
  design: DesignConfig;
  brand: MoneyConfig & { fullName: string; email: string; phone: string };
}) {
  const money = (amount: number) => formatMoney(amount, brand);
  return (
    <article
      style={{
        width: 780,
        minHeight: 1050,
        padding: 64,
        boxSizing: "border-box",
        color: design.textColor,
        backgroundColor: design.backgroundColor,
        backgroundImage: design.backgroundImage ? `url("${design.backgroundImage}")` : undefined,
        backgroundPosition: "center",
        backgroundSize: "cover",
        fontFamily: design.fontFamily,
        border: `12px ${design.borderStyle} ${design.borderColor}`,
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", gap: 24, borderBottom: `2px solid ${design.borderColor}`, paddingBottom: 24 }}>
        <div>
          {design.logoUrl ? <img src={design.logoUrl} alt="" crossOrigin="anonymous" style={{ maxWidth: 150, maxHeight: 70, objectFit: "contain", marginBottom: 14 }} /> : null}
          <h1 style={{ margin: 0, fontSize: 32, color: design.accentColor }}>{brand.fullName}</h1>
          <p style={{ margin: "8px 0 0", fontSize: 13 }}>{brand.email} · {brand.phone}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <h2 style={{ margin: 0, fontSize: 28 }}>{design.title}</h2>
          <p style={{ margin: "8px 0 0", fontSize: 14 }}>{quote.reference}</p>
          {quote.validUntil ? <p style={{ margin: "4px 0 0", fontSize: 13 }}>Valid until {quote.validUntil}</p> : null}
        </div>
      </header>

      <section style={{ margin: "30px 0", display: "flex", justifyContent: "space-between", gap: 24 }}>
        <div>
          <p style={{ margin: "0 0 6px", color: design.accentColor, fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5 }}>Prepared for</p>
          <strong style={{ fontSize: 18 }}>{quote.clientName}</strong>
          {quote.companyName ? <p style={{ margin: "5px 0 0" }}>{quote.companyName}</p> : null}
          <p style={{ margin: "5px 0 0" }}>{quote.clientEmail}{quote.clientPhone ? ` · ${quote.clientPhone}` : ""}</p>
        </div>
        <p style={{ maxWidth: 310, margin: 0, fontSize: 14, lineHeight: 1.6 }}>{design.subtitle}<br />{design.body}</p>
      </section>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ backgroundColor: design.accentColor, color: "#fff" }}>
            <th style={{ padding: 12, textAlign: "left" }}>Description</th>
            <th style={{ padding: 12, textAlign: "right" }}>Qty</th>
            <th style={{ padding: 12, textAlign: "right" }}>Unit price</th>
            <th style={{ padding: 12, textAlign: "right" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.map((item, index) => (
            <tr key={`${item.description}-${index}`} style={{ borderBottom: `1px solid ${design.borderColor}` }}>
              <td style={{ padding: 12 }}>{item.description}</td>
              <td style={{ padding: 12, textAlign: "right" }}>{item.quantity}</td>
              <td style={{ padding: 12, textAlign: "right" }}>{money(item.unitPrice)}</td>
              <td style={{ padding: 12, textAlign: "right" }}>{money(item.quantity * item.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ width: 300, margin: "24px 0 0 auto", fontSize: 14 }}>
        <p style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><strong>{money(quote.subtotal)}</strong></p>
        {quote.discount ? <p style={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><strong>−{money(quote.discount)}</strong></p> : null}
        {quote.tax ? <p style={{ display: "flex", justifyContent: "space-between" }}><span>Tax</span><strong>{money(quote.tax)}</strong></p> : null}
        <p style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${design.borderColor}`, paddingTop: 12, fontSize: 20 }}>
          <strong>Total</strong><strong style={{ color: design.accentColor }}>{money(quote.total)}</strong>
        </p>
      </div>

      {quote.terms ? (
        <section style={{ marginTop: 40, borderTop: `1px solid ${design.borderColor}`, paddingTop: 18 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Terms & conditions</h3>
          <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.7 }}>{quote.terms}</p>
        </section>
      ) : null}
      <footer style={{ marginTop: 50, color: design.accentColor, textAlign: "center", fontSize: 14 }}>{design.footer}</footer>
    </article>
  );
}

export function QuotePdfActions({
  quote,
  design,
  brand,
  alreadySent,
}: {
  quote: QuoteDocumentData;
  design: DesignConfig;
  brand: MoneyConfig & { fullName: string; email: string; phone: string };
  alreadySent: boolean;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function createPdf() {
    if (!nodeRef.current) throw new Error("Quotation preview is unavailable.");
    const dataUrl = await toPng(nodeRef.current, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: design.backgroundColor,
    });
    const image = new Image();
    image.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not render the quotation."));
    });
    const pdf = new jsPDF("portrait", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imageHeight = (image.height / image.width) * pageWidth;
    const pages = Math.ceil(imageHeight / pageHeight);
    for (let page = 0; page < pages; page += 1) {
      if (page) pdf.addPage();
      pdf.addImage(dataUrl, "PNG", 0, -page * pageHeight, pageWidth, imageHeight);
    }
    return pdf;
  }

  async function download() {
    setBusy(true);
    setMessage("");
    try {
      const pdf = await createPdf();
      pdf.save(`${quote.reference}.pdf`);
      setMessage("Quotation PDF downloaded.");
    } catch (error) {
      console.error("Quotation PDF export failed:", error);
      setMessage("Could not export the quotation. Check design image URLs and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (alreadySent && !window.confirm(`Resend quotation ${quote.reference} to ${quote.clientEmail}?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const pdf = await createPdf();
      const formData = new FormData();
      formData.set("file", pdf.output("blob"), `${quote.reference}.pdf`);
      const response = await fetch(`/api/control-room/quotes/${quote.id}/send`, { method: "POST", body: formData });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Could not send this quotation.");
      setMessage(`Quotation PDF sent to ${quote.clientEmail}.`);
    } catch (error) {
      console.error("Quotation email failed:", error);
      setMessage(error instanceof Error ? error.message : "Could not send the quotation.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void download()} className="btn btn-outline btn-sm">Download PDF</button>
        <button type="button" disabled={busy || !quote.clientEmail} onClick={() => void send()} className="btn btn-primary btn-sm">
          {alreadySent ? "Resend PDF to client" : "Send PDF to client"}
        </button>
      </div>
      {message ? <p role="status" className="text-xs text-muted">{message}</p> : null}
      <div className="max-h-[75vh] overflow-auto rounded-xl border border-line bg-surface-2 p-3">
        <div className="origin-top-left scale-[0.58] sm:scale-[0.75]">
          <div ref={nodeRef} className="w-[780px]">
            <QuoteDocument quote={quote} design={design} brand={brand} />
          </div>
        </div>
      </div>
    </div>
  );
}
