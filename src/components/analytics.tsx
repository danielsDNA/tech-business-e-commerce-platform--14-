"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Analytics loaders. All providers are opt in through environment variables:
 *   NEXT_PUBLIC_GOOGLE_ANALYTICS_ID     Google Analytics 4 measurement ID
 *   NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS "true" for Vercel Web Analytics
 *   NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS "true" for Vercel Speed Insights
 *   NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT "true" to wait for cookie consent
 *
 * Nothing is injected when the variables are absent, so the site stays free of
 * third party requests until the owner enables them.
 */
const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || "";
const VERCEL_ANALYTICS = process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS === "true";
const VERCEL_SPEED_INSIGHTS = process.env.NEXT_PUBLIC_ENABLE_VERCEL_SPEED_INSIGHTS === "true";
const REQUIRE_CONSENT = process.env.NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT === "true";
const CONSENT_KEY = "dmp-analytics-consent";

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(!REQUIRE_CONSENT);

  useEffect(() => {
    if (!REQUIRE_CONSENT) return;
    try {
      setConsented(window.localStorage.getItem(CONSENT_KEY) === "accepted");
    } catch {
      setConsented(false);
    }
  }, []);

  function accept() {
    try {
      window.localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      /* private mode */
    }
    setConsented(true);
  }

  function decline() {
    try {
      window.localStorage.setItem(CONSENT_KEY, "declined");
    } catch {
      /* private mode */
    }
    setConsented(false);
  }

  return (
    <>
      {GA_ID && consented ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="dmp-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
      {VERCEL_ANALYTICS && consented ? <Analytics /> : null}
      {VERCEL_SPEED_INSIGHTS && consented ? <SpeedInsights /> : null}

      {REQUIRE_CONSENT && !consented ? (
        <div className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-2xl border border-line bg-surface p-4 shadow-2xl md:inset-x-auto md:right-4 md:left-4" style={{ borderRadius: "0.9rem 0 0.9rem 0" }}>
          <p className="text-[12.5px] leading-relaxed text-ink">
            We use privacy friendly analytics to see which pages help visitors. Nothing is loaded until you choose.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={accept} className="cta-red cta-red--sm">Allow analytics</button>
            <button type="button" onClick={decline} className="btn btn-outline btn-sm">No thanks</button>
          </div>
        </div>
      ) : null}
    </>
  );
}
