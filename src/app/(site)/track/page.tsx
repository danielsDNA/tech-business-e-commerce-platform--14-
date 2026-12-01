import type { Metadata } from "next";
import { TrackForm } from "@/components/site/track-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your DanielsMrP order with your reference number and the phone or email used at checkout.",
};

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  const { reference = "" } = await searchParams;
  return (
    <div className="shell py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <p className="eyebrow">Order tracking</p>
          <h1 className="display-sm mt-3">Where is my order?</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Enter your order reference (it starts with <span className="text-ink">DMP-</span>) and the phone number or email
            used at checkout. For your security we never display an order without matching contact details.
          </p>
          <ul className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
            {[
              ["Pending", "Order received · our team is confirming stock and payment."],
              ["Confirmed", "Stock reserved and payment instructions issued."],
              ["Processing", "Being configured, packed or prepared for dispatch."],
              ["Ready for delivery", "With our rider or ready for pickup."],
              ["Completed", "Delivered and signed off."],
            ].map(([status, description]) => (
              <li key={status} className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>
                  <span className="block text-ink">{status}</span>
                  <span className="text-xs text-muted">{description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <TrackForm initialReference={reference} />
      </div>
    </div>
  );
}
