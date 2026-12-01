"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { useMoney } from "@/components/money-provider";
import { PaymentProofUpload } from "@/components/site/payment-proof-upload";
import { FrameButton } from "@/components/ui/frame-button";
import { WhatsAppGlyph } from "@/components/brand/social-icons";

type PaymentMethod = { id: string; label: string; description: string; enabled: boolean };

type Props = {
  brandName: string;
  deliveryFee: number;
  freeDeliveryFrom: number;
  paymentMethods: PaymentMethod[];
  whatsappEnabled: boolean;
  onlineEnabled: boolean;
  buySlug?: string;
};

type SuccessState = {
  reference: string;
  total: number;
  whatsappUrl: string;
  method: string;
  methodLabel: string;
  phone: string;
};

export function CheckoutClient({ brandName, deliveryFee, freeDeliveryFrom, paymentMethods, whatsappEnabled, onlineEnabled, buySlug = "" }: Props) {
  const { items, ready, subtotal, clear, add } = useCart();
  const { money } = useMoney();
  const [gateway, setGateway] = useState<string>(paymentMethods[0]?.id ?? "cash_on_delivery");
  const [pending, setPending] = useState<"online" | "whatsapp" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const buyHandled = useRef(false);
  useEffect(() => {
    if (!buySlug || !ready || buyHandled.current) return;
    buyHandled.current = true;
    if (items.some((item) => item.slug === buySlug)) return;
    void (async () => {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(buySlug)}`);
        const data = (await response.json()) as {
          ok?: boolean;
          product?: { id: string; slug: string; name: string; price: number; imageUrl: string; sku: string; stock: number };
        };
        if (response.ok && data.ok && data.product) {
          add(
            {
              id: data.product.id,
              slug: data.product.slug,
              name: data.product.name,
              price: data.product.price,
              image: data.product.imageUrl,
              sku: data.product.sku,
              stock: data.product.stock,
            },
            1,
          );
        }
      } catch {
        /* ignore, the customer can add manually */
      }
    })();
  }, [add, buySlug, items, ready]);

  const shipping = subtotal >= freeDeliveryFrom ? 0 : deliveryFee;
  const total = subtotal + shipping;

  if (!ready) {
    return <div className="skeleton h-64 w-full" />;
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="card p-8 text-center md:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h2 className="display-sm mt-5 text-2xl md:text-3xl">Order received</h2>
          <p className="mt-3 text-sm text-muted">
            Your reference is <strong className="font-display text-base text-ink">{success.reference}</strong>. Total{" "}
            <strong className="text-ink">{money(success.total)}</strong>.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Next step: confirm the order on WhatsApp so we can reserve stock and share the {success.methodLabel} payment details.
            Then attach your screenshot below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={success.whatsappUrl} target="_blank" rel="noopener noreferrer" className="cta-red">
              <WhatsAppGlyph className="h-4 w-4" /> Confirm on WhatsApp
            </a>
            <Link href={`/track?reference=${encodeURIComponent(success.reference)}`} className="btn btn-outline">
              Track this order <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-5 text-[11px] text-muted">
            Keep your reference safe. You will need it plus the phone number used here to track the order.
          </p>
        </div>

        <div className="card p-5 md:p-6">
          <PaymentProofUpload reference={success.reference} phone={success.phone} paymentLabel={success.methodLabel} />
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="card flex flex-col items-center gap-3 p-16 text-center">
        <h2 className="font-display text-xl">Nothing to check out yet</h2>
        <p className="text-sm text-muted">Add products to your cart first.</p>
        <Link href="/shop" className="cta-red cta-red--sm mt-2">Browse the store</Link>
      </div>
    );
  }

  async function submit(channel: "online" | "whatsapp", form: HTMLFormElement) {
    if (!form.reportValidity()) return;
    setPending(channel);
    setError(null);
    const formData = new FormData(form);
    const payload = {
      items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
      customerName: String(formData.get("customerName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      address: String(formData.get("address") ?? ""),
      district: String(formData.get("district") ?? ""),
      instructions: String(formData.get("instructions") ?? ""),
      paymentMethod: channel === "whatsapp" ? "cash_on_delivery" : gateway,
      channel,
    };
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        reference?: string;
        total?: number;
        whatsappUrl?: string;
      };
      if (!response.ok || !data.ok || !data.reference) {
        setError(data.error || "We could not create your order. Please try again.");
        return;
      }
      const methodLabel = channel === "whatsapp"
        ? "WhatsApp ordering"
        : paymentMethods.find((method) => method.id === gateway)?.label ?? "Selected method";
      clear();
      setSuccess({
        reference: data.reference,
        total: data.total ?? total,
        whatsappUrl: data.whatsappUrl ?? "#",
        method: gateway,
        methodLabel,
        phone: String(formData.get("phone") ?? ""),
      });
      if (channel === "whatsapp" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <form
      ref={formRef}
      className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start"
      onSubmit={(event) => {
        event.preventDefault();
        void submit("online", event.currentTarget);
      }}
    >
      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="font-display text-lg">Delivery details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="customerName">Full name</label>
              <input id="customerName" name="customerName" required minLength={2} className="input" autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" required minLength={7} className="input" autoComplete="tel" placeholder="+256 7xx xxx xxx" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" className="input" autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="district">District / city</label>
              <input id="district" name="district" required minLength={2} className="input" placeholder="Kampala" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">Delivery address</label>
              <input id="address" name="address" required minLength={3} className="input" placeholder="Street, building, landmark" autoComplete="street-address" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="instructions">Delivery instructions</label>
              <textarea id="instructions" name="instructions" className="textarea" placeholder="Access notes, preferred delivery time, installation request…" />
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg">Payment method</h2>
          <p className="mt-1 text-xs text-muted">
            Place the order, confirm it on WhatsApp, then upload a screenshot of your payment. We verify it before dispatch;
            payment status never changes automatically from the browser.
          </p>
          <div className="mt-4 grid gap-2.5">
            {paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  gateway === method.id ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={gateway === method.id}
                  onChange={() => setGateway(method.id)}
                  className="mt-1 accent-[var(--accent)]"
                />
                <span>
                  <span className="block text-sm font-medium">{method.label}</span>
                  <span className="mt-0.5 block text-[11px] text-muted">{method.description}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-[11px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" /> No card details are collected or stored on this website.
          </p>
        </section>

        {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}
      </div>

      <aside className="card p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg">Your order</h2>
        <ul className="mt-4 space-y-3 border-b border-line pb-4">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate">{item.name}</span>
                <span className="text-[11px] text-muted">× {item.quantity}</span>
              </span>
              <span className="shrink-0">{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? "Free" : money(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt>Total</dt><dd className="font-display">{money(total)}</dd></div>
        </dl>

        <button type="submit" disabled={!onlineEnabled || pending !== null} className="cta-red mt-5 w-full">
          {pending === "online" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {pending === "online" ? "Placing order…" : "Place order"}
        </button>
        {whatsappEnabled ? (
          <div className="mt-3">
            <FrameButton
              disabled={pending !== null}
              className="w-full"
              onClick={() => {
                if (pending !== null || !formRef.current) return;
                void submit("whatsapp", formRef.current);
              }}
            >
              {pending === "whatsapp" ? <Loader2 className="h-4 w-4 animate-spin" /> : <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" />}
              Confirm via WhatsApp
            </FrameButton>
          </div>
        ) : null}
        {!onlineEnabled ? <p className="mt-3 text-[11px] text-warning">Online payment is paused. Please use WhatsApp ordering.</p> : null}
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          By placing an order you agree to be contacted on the number provided to confirm delivery and payment with {brandName}.
        </p>
      </aside>
    </form>
  );
}
