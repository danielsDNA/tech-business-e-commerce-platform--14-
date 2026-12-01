"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { whatsappLink } from "@/lib/utils";
import { useMoney } from "@/components/money-provider";
import { WhatsAppGlyph } from "@/components/brand/social-icons";

export function CartView({
  deliveryFee,
  freeDeliveryFrom,
  whatsapp,
  brandName,
}: {
  deliveryFee: number;
  freeDeliveryFrom: number;
  whatsapp: string;
  brandName: string;
}) {
  const { items, ready, subtotal, remove, setQuantity, clear } = useCart();
  const { money } = useMoney();

  if (!ready) {
    return (
      <div className="grid gap-4">
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-24 w-full" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-20 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-line bg-surface-2 text-muted">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h2 className="font-display text-2xl">Your cart is empty</h2>
        <p className="max-w-sm text-sm text-muted">
          Browse networking, surveillance and computing equipment · all priced in UGX with delivery across Uganda.
        </p>
        <Link href="/shop" className="cta-red cta-red--sm mt-2">
          Browse the store <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= freeDeliveryFrom ? 0 : deliveryFee;
  const total = subtotal + shipping;

  const orderText = [
    `Hello ${brandName}, I would like to order:`,
    "",
    ...items.map((item) => `• ${item.name} × ${item.quantity} · ${money(item.price * item.quantity)}`),
    "",
    `Subtotal: ${money(subtotal)}`,
    `Delivery: ${shipping === 0 ? "Free" : money(shipping)}`,
    `Total: ${money(total)}`,
    "",
    "Please confirm availability and delivery details.",
  ].join("\n");

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_0.5fr] lg:items-start">
      <div className="card divide-y divide-line overflow-hidden">
        {items.map((item) => (
          <div key={item.id} className="cart-row flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <Link href={`/shop/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : null}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/shop/${item.slug}`} className="cart-link font-display text-sm tracking-tight text-ink">{item.name}</Link>
              <p className="mt-0.5 text-[11px] text-muted">SKU {item.sku} · {money(item.price)} each</p>
              <p className="mt-1 text-[11px] text-muted">{item.stock > 0 ? `${item.stock} available` : "Currently out of stock"}</p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center rounded-full border border-line">
                <button
                  type="button"
                  aria-label={`Decrease quantity for ${item.name}`}
                  onClick={() => setQuantity(item.id, item.quantity - 1)}
                  className="cart-qty grid h-9 w-9 place-items-center text-muted"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm">{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase quantity for ${item.name}`}
                  onClick={() => setQuantity(item.id, item.quantity + 1)}
                  className="cart-qty grid h-9 w-9 place-items-center text-muted"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="w-24 text-right font-display text-sm">{money(item.price * item.quantity)}</p>
              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label={`Remove ${item.name}`}
                className="cart-remove grid h-8 w-8 place-items-center rounded-full"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 p-4">
          <Link href="/shop" className="cart-link text-xs text-muted">← Continue shopping</Link>
          <button type="button" onClick={clear} className="cart-link text-xs text-muted">Clear cart</button>
        </div>
      </div>

      <aside className="card p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg">Order summary</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? "Free" : money(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-medium">Total</dt><dd className="font-display text-lg">{money(total)}</dd></div>
        </dl>
        {subtotal < freeDeliveryFrom ? (
          <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-[11px] text-accent-2">
            Add {money(freeDeliveryFrom - subtotal)} more for free delivery.
          </p>
        ) : null}
        <Link href="/checkout" className="cta-red mt-5 w-full">
          Proceed to checkout <ArrowRight className="h-4 w-4" />
        </Link>
        <a
          href={whatsappLink(whatsapp, orderText)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline mt-2 w-full"
        >
          Order on WhatsApp
        </a>
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Payment is confirmed by our team before dispatch. We never ask for your mobile money PIN.
        </p>
      </aside>
    </div>
  );
}
