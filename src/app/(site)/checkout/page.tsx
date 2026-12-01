import type { Metadata } from "next";
import { CheckoutClient } from "@/components/site/checkout-client";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure checkout",
  description: "Complete your DanielsMrP order with delivery details and your preferred payment method.",
};

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ buy?: string }> }) {
  const { buy } = await searchParams;
  const settings = await getSettings();
  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">Checkout</p>
      <h1 className="display-sm mt-3">Complete your order</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">{settings.commerce.checkoutNote}</p>
      <div className="mt-8">
        <CheckoutClient
          brandName={settings.brand.name}
          deliveryFee={settings.brand.deliveryFee}
          freeDeliveryFrom={settings.brand.freeDeliveryFrom}
          paymentMethods={settings.commerce.paymentMethods.filter((method) => method.enabled)}
          whatsappEnabled={settings.commerce.whatsappOrdersEnabled}
          onlineEnabled={settings.commerce.onlineCheckoutEnabled}
          buySlug={buy ?? ""}
        />
      </div>
    </div>
  );
}
