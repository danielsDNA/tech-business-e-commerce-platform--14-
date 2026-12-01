import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-button";
import { getSettings } from "@/lib/settings";
import { TechBackdrop, AnimatedCursor } from "@/components/site/tech-backdrop";
import { ChatWidget } from "@/components/site/chat-widget";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="relative flex min-h-screen flex-col">
      <TechBackdrop />
      <AnimatedCursor />
      <SiteHeader
        brandName={settings.brand.name}
        subBrand={settings.brand.subBrand}
        logoUrl={settings.brand.logoUrl}
        tagline="Tech-Knowledge"
        phone={settings.brand.phone}
        email={settings.brand.email}
        announcement={settings.announcement}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppFloat number={settings.brand.whatsapp} brandName={settings.brand.name} />
      <ChatWidget settings={settings.chatbot} whatsapp={settings.brand.whatsapp} brandName={settings.brand.name} />
    </div>
  );
}
