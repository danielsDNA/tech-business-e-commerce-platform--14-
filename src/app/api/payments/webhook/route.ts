import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderStatusHistory, orders } from "@/db/schema";

/**
 * Payment provider webhook (Flutterwave / Pesapal / MTN MoMo compatible).
 *
 * Security rules:
 *  - The signature header (or the raw body signature) is verified with
 *    PAYMENT_WEBHOOK_SECRET before anything is trusted.
 *  - The order is located by its reference; the amount is checked against the
 *    stored order total before it is marked paid.
 *  - Idempotent: repeated deliveries are safe.
 */
export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json({ ok: false, error: "Payment webhook is not configured." }, { status: 503 });
  }

  const raw = await request.text();
  const signature =
    request.headers.get("x-payment-signature") ||
    request.headers.get("verif-hash") ||
    request.headers.get("x-signature") ||
    "";
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const provided = signature.replace(/^sha256=/i, "").trim();

  let valid = false;
  try {
    valid = provided.length === expected.length && timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  } catch {
    valid = false;
  }
  if (!valid) {
    return Response.json({ ok: false, error: "Invalid signature." }, { status: 401 });
  }

  let payload: { reference?: string; status?: string; amount?: number; providerReference?: string; note?: string };
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  const reference = String(payload.reference ?? "").trim().toUpperCase();
  if (!reference) return Response.json({ ok: false, error: "Missing reference." }, { status: 422 });

  const rows = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1);
  const order = rows[0];
  if (!order) return Response.json({ ok: false, error: "Unknown order." }, { status: 404 });

  const paid = ["successful", "success", "completed", "paid"].includes(String(payload.status).toLowerCase());
  if (!paid) {
    return Response.json({ ok: true, received: true, updated: false });
  }
  if (typeof payload.amount === "number" && payload.amount < order.total) {
    return Response.json({ ok: false, error: "Amount does not match the order total." }, { status: 409 });
  }
  if (order.paymentStatus === "paid") {
    return Response.json({ ok: true, received: true, updated: false });
  }

  await db
    .update(orders)
    .set({ paymentStatus: "paid", status: order.status === "pending" ? "processing" : order.status, updatedAt: new Date() })
    .where(eq(orders.id, order.id));

  await db.insert(orderStatusHistory).values({
    orderId: order.id,
    status: "processing",
    note: `Payment verified by provider${payload.providerReference ? ` (${payload.providerReference})` : ""}`,
  });

  return Response.json({ ok: true, received: true, updated: true });
}
