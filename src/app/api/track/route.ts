import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orderStatusHistory, orders } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  reference: z.string().trim().min(4).max(30),
  contact: z.string().trim().min(3).max(160),
});

function normalise(value: string) {
  return value.toLowerCase().replace(/[\s\-()+]/g, "");
}

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "track"), { limit: 12, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many lookups. Please wait a moment." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Enter your order reference and phone or email." }, { status: 422 });
  }

  const reference = parsed.data.reference.trim().toUpperCase();
  const rows = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1);
  const order = rows[0];

  // Generic message on purpose: never reveal whether a reference exists.
  const notFound = Response.json(
    { ok: false, error: "No order matches those details. Check the reference and phone/email used at checkout." },
    { status: 404 },
  );
  if (!order) return notFound;

  const contact = normalise(parsed.data.contact);
  const matchesPhone = normalise(order.phone) === contact || normalise(order.phone).endsWith(contact);
  const matchesEmail = order.email && normalise(order.email) === contact;
  if (!matchesPhone && !matchesEmail) return notFound;

  const [items, history] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select().from(orderStatusHistory).where(eq(orderStatusHistory.orderId, order.id)).orderBy(asc(orderStatusHistory.createdAt)),
  ]);

  return Response.json({
    ok: true,
    order: {
      reference: order.reference,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      customerName: order.customerName,
      phone: order.phone,
      district: order.district,
      address: order.address,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      createdAt: order.createdAt,
    },
    items: items.map((item) => ({ name: item.name, quantity: item.quantity, unitPrice: item.unitPrice, lineTotal: item.lineTotal })),
    history: history.map((entry) => ({ status: entry.status, note: entry.note, createdAt: entry.createdAt })),
  });
}
