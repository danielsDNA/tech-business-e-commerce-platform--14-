import type { DesignConfig, DesignType } from "@/lib/designs";

/* eslint-disable @next/next/no-img-element */
export function DesignPreview({ design, type }: { design: DesignConfig; type: DesignType }) {
  const isEmail = type === "campaign";
  const isCertificate = type === "certificate";
  const border = design.borderStyle === "double" ? "double" : design.borderStyle;

  return (
    <article
      style={{
        boxSizing: "border-box",
        width: "100%",
        minHeight: isCertificate ? 720 : 620,
        padding: 38,
        color: design.textColor,
        backgroundColor: design.backgroundColor,
        backgroundImage: design.backgroundImage ? `linear-gradient(#0002,#0002),url("${design.backgroundImage}")` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: design.fontFamily,
        border: `8px ${border} ${design.borderColor}`,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ border: `1px solid ${design.borderColor}`, minHeight: isCertificate ? 630 : 530, padding: 30, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: design.layout === "centered" ? "center" : "space-between", gap: 18 }}>
          {design.logoUrl ? <img src={design.logoUrl} alt="" style={{ maxWidth: 140, maxHeight: 55, objectFit: "contain" }} /> : <span style={{ color: design.accentColor, fontSize: 13, fontWeight: 700, letterSpacing: 2 }}>YOUR BRAND</span>}
          {!isCertificate ? <span style={{ fontSize: 12, opacity: 0.75 }}>{isEmail ? "CLIENT UPDATE" : "PREPARED FOR CLIENT"}</span> : null}
        </header>

        <main style={{ textAlign: design.layout === "split" ? "left" : "center", margin: "40px auto", maxWidth: isEmail ? 560 : 650, width: "100%" }}>
          <p style={{ color: design.accentColor, fontSize: 11, letterSpacing: 3, textTransform: "uppercase" }}>
            {isCertificate ? "RECOGNITION" : isEmail ? "NEWS & UPDATES" : "DANIELSMRP · TECH-KNOWLEDGE"}
          </p>
          <h1 style={{ fontSize: isCertificate ? 38 : 32, lineHeight: 1.15, margin: "16px 0", fontWeight: 600 }}>
            {design.title}
          </h1>
          <p style={{ fontSize: isCertificate ? 20 : 15, lineHeight: 1.6, opacity: 0.82 }}>{design.subtitle}</p>

          {isCertificate ? (
            <>
              <p style={{ margin: "42px 0 10px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", opacity: 0.7 }}>Learner name</p>
              <p style={{ color: design.accentColor, fontSize: 34, fontWeight: 600, margin: 0 }}>Student Full Name</p>
              <p style={{ margin: "20px auto", maxWidth: 460, fontSize: 15, lineHeight: 1.7 }}>{design.body}</p>
              <div style={{ margin: "42px auto 0", paddingTop: 16, width: 220, borderTop: `1px solid ${design.borderColor}`, fontSize: 12 }}>
                Course · Completion date
              </div>
            </>
          ) : isEmail ? (
            <>
              {design.backgroundImage ? <div style={{ height: 110, margin: "22px 0", borderRadius: 8 }} /> : null}
              <p style={{ fontSize: 14, lineHeight: 1.7, textAlign: "left", whiteSpace: "pre-wrap" }}>{design.body}</p>
              <span style={{ display: "inline-block", marginTop: 20, background: design.accentColor, color: design.backgroundColor, padding: "12px 20px", borderRadius: 4, fontWeight: 700 }}>
                {design.ctaLabel || "Learn more"}
              </span>
            </>
          ) : (
            <section style={{ marginTop: 34, textAlign: "left" }}>
              <p style={{ fontSize: 14, lineHeight: 1.65 }}>{design.body}</p>
              <div style={{ marginTop: 28, padding: 16, borderTop: `1px solid ${design.borderColor}`, borderBottom: `1px solid ${design.borderColor}`, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>Professional services · 1</span><strong>UGX 1,250,000</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, fontWeight: 700 }}>
                <span>Total</span><span style={{ color: design.accentColor }}>UGX 1,250,000</span>
              </div>
            </section>
          )}
        </main>

        <footer style={{ borderTop: `1px solid ${design.borderColor}`, paddingTop: 16, display: "flex", justifyContent: "space-between", gap: 20, fontSize: 11, opacity: 0.8 }}>
          <span>{design.footer}</span>
          <span>{isCertificate ? "VERIFY · DMP-000000" : isEmail ? "Unsubscribe" : "danielsmrp.com · Kampala, Uganda"}</span>
        </footer>
      </div>
    </article>
  );
}
