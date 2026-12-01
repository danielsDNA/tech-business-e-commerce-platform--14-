import type { Metadata } from "next";
import { CartView } from "@/components/site/cart-view";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping cart",
  description: "Review your DanielsMrP tech store cart, adjust quantities and proceed to checkout or WhatsApp ordering.",
};

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">Your order</p>
      <h1 className="display-sm mt-3">Shopping cart</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">
        Stock and prices are verified again on the server before your order is created.
      </p>
      <div className="mt-8">
        <CartView
          deliveryFee={settings.brand.deliveryFee}
          freeDeliveryFrom={settings.brand.freeDeliveryFrom}
          whatsapp={settings.brand.whatsapp}
          brandName={settings.brand.name}
        />
      </div>
    </div>
  );
}
