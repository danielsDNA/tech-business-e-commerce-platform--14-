"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import type { DesignConfig } from "@/lib/designs";

/* eslint-disable @next/next/no-img-element */
export function CertificateDownload({
  certificate,
  design,
}: {
  certificate: {
    certificateNumber: string;
    studentName: string;
    courseTitle: string;
    completedOn: string;
    verificationCode: string;
  };
  design: DesignConfig;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function download() {
    if (!previewRef.current) return;
    setBusy(true);
    setMessage("");
    try {
      const image = await toPng(previewRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: design.backgroundColor,
      });
      const pdf = new jsPDF("landscape", "mm", "a4");
      const width = pdf.internal.pageSize.getWidth();
      const height = pdf.internal.pageSize.getHeight();
      const imageHeight = (previewRef.current.scrollHeight / previewRef.current.scrollWidth) * width;
      const scale = Math.min(1, height / imageHeight);
      const drawnWidth = width * scale;
      const drawnHeight = imageHeight * scale;
      pdf.addImage(image, "PNG", (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
      pdf.save(`${certificate.certificateNumber}.pdf`);
      setMessage("Certificate PDF downloaded.");
    } catch (error) {
      console.error("Certificate PDF export failed:", error);
      setMessage("Could not export this certificate. Check design image URLs and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" disabled={busy} onClick={() => void download()} className="btn btn-primary btn-sm">Download certificate PDF</button>
      {message ? <p role="status" className="text-xs text-muted">{message}</p> : null}
      <div className="overflow-auto rounded-xl border border-line bg-surface-2 p-3">
        <div ref={previewRef} style={{
          width: 1000,
          minHeight: 700,
          boxSizing: "border-box",
          padding: 54,
          backgroundColor: design.backgroundColor,
          backgroundImage: design.backgroundImage ? `url("${design.backgroundImage}")` : undefined,
          backgroundPosition: "center",
          backgroundSize: "cover",
          color: design.textColor,
          fontFamily: design.fontFamily,
          border: `12px ${design.borderStyle} ${design.borderColor}`,
          textAlign: "center",
        }}>
          <div style={{ minHeight: 565, padding: 32, border: `1px solid ${design.borderColor}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            {design.logoUrl ? <img src={design.logoUrl} alt="" crossOrigin="anonymous" style={{ maxWidth: 140, maxHeight: 64, objectFit: "contain" }} /> : <span style={{ color: design.accentColor, fontSize: 13, letterSpacing: 3, fontWeight: 700 }}>DANIELSMRP · TECH-KNOWLEDGE</span>}
            <div>
              <p style={{ color: design.accentColor, fontSize: 13, letterSpacing: 4, textTransform: "uppercase" }}>Certificate of achievement</p>
              <h1 style={{ margin: "16px 0", fontSize: 42, fontWeight: 600 }}>{design.title}</h1>
              <p style={{ fontSize: 18 }}>{design.subtitle}</p>
              <p style={{ margin: "32px 0 8px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", opacity: 0.75 }}>Presented to</p>
              <p style={{ margin: 0, color: design.accentColor, fontSize: 38, fontWeight: 600 }}>{certificate.studentName}</p>
              <p style={{ maxWidth: 650, margin: "20px auto", fontSize: 17, lineHeight: 1.65 }}>{design.body} <strong>{certificate.courseTitle}</strong>.</p>
              <p style={{ margin: "16px 0 0", fontSize: 14 }}>Completed on {certificate.completedOn}</p>
            </div>
            <footer style={{ width: "100%", borderTop: `1px solid ${design.borderColor}`, paddingTop: 16, display: "flex", justifyContent: "space-between", gap: 20, fontSize: 11 }}>
              <span>{design.footer}</span>
              <span>{certificate.certificateNumber} · Verify {certificate.verificationCode}</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
