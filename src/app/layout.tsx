import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { getSettings } from "@/lib/settings";
import { CartProvider } from "@/components/cart-provider";
import { MoneyProvider } from "@/components/money-provider";
import { AnalyticsScripts } from "@/components/analytics";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const { seo, brand } = settings;
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(seo.siteUrl);
  } catch {
    metadataBase = undefined;
  }
  return {
    metadataBase,
    title: {
      default: seo.title,
      template: `%s · ${brand.name}`,
    },
    description: seo.description,
    keywords: seo.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
    applicationName: brand.fullName,
    authors: [{ name: brand.fullName }],
    openGraph: {
      type: "website",
      title: seo.title,
      description: seo.description,
      siteName: brand.fullName,
      images: seo.ogImage ? [{ url: seo.ogImage, width: 1200, height: 630, alt: brand.fullName }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      site: seo.twitterHandle || undefined,
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
    robots: { index: true, follow: true },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const themeVars = {
    "--default-mode": settings.theme.defaultMode,
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      data-theme={settings.theme.defaultMode}
      data-template={settings.theme.template}
      style={themeVars}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#080E19" />
      </head>
      <body>
        <Script id="dmp-theme-bootstrap" strategy="beforeInteractive">
          {`(function(){try{var d=document.documentElement;var m=localStorage.getItem('dmp-theme');if(m==='light'||m==='dark'){d.setAttribute('data-theme',m);}var t=localStorage.getItem('dmp-template');if(t){d.setAttribute('data-template',t);}}catch(e){}})();`}
        </Script>
        <MoneyProvider
          currency={settings.brand.currency}
          usdRate={settings.brand.usdRate}
          showBothCurrencies={settings.brand.showBothCurrencies}
        >
          <CartProvider>{children}</CartProvider>
        </MoneyProvider>
        <AnalyticsScripts />
      </body>
    </html>
  );
}
