import { z } from "zod";
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { customers, orderItems, orderStatusHistory, orders, products } from "@/db/schema";
import { getSettings } from "@/lib/settings";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { effectivePrice, generateOrderReference, whatsappLink } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { sendOrderConfirmation, sendOrderNotificationToOwner } from "@/lib/email";

const schema = z.object({
  items: z
    .array(z.object({ id: z.string().uuid(), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Your cart is empty")
    .max(40),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  address: z.string().trim().min(3, "Delivery address is required").max(400),
  district: z.string().trim().min(2, "District is required").max(120),
  instructions: z.string().trim().max(600).optional().default(""),
  paymentMethod: z.string().trim().min(2).max(40),
  channel: z.enum(["online", "whatsapp"]).default("online"),
});

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "checkout"), { limit: 8, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Check the form fields." }, { status: 422 });
  }
  const data = parsed.data;

  const settings = await getSettings();
  if (!settings.commerce.onlineCheckoutEnabled) {
    return Response.json({ ok: false, error: "Online ordering is temporarily paused. Please order via WhatsApp." }, { status: 503 });
  }
  const method = settings.commerce.paymentMethods.find((option) => option.id === data.paymentMethod && option.enabled);
  if (!method) {
    return Response.json({ ok: false, error: "Selected payment method is unavailable." }, { status: 422 });
  }

  // Merge duplicate lines so stock checks are accurate.
  const quantities = new Map<string, number>();
  for (const item of data.items) {
    quantities.set(item.id, (quantities.get(item.id) ?? 0) + item.quantity);
  }
  const ids = [...quantities.keys()];

  try {
    const result = await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(products)
        .where(inArray(products.id, ids))
        .for("update");

      if (rows.length !== ids.length) throw new Error("Some products are no longer available.");

      const lineItems = rows.map((product) => {
        const quantity = quantities.get(product.id) ?? 0;
        if (!product.isPublished) throw new Error(`${product.name} is not available.`);
        if (product.stock < quantity) {
          throw new Error(`Only ${product.stock} × ${product.name} left in stock.`);
        }
        const unitPrice = effectivePrice(product);
        return {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          imageUrl: product.imageUrl,
          unitPrice,
          quantity,
          lineTotal: unitPrice * quantity,
        };
      });

      const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
      const deliveryFee = subtotal >= settings.brand.freeDeliveryFrom ? 0 : settings.brand.deliveryFee;
      const total = subtotal + deliveryFee;

      const existingCustomer = await tx
        .select()
        .from(customers)
        .where(eq(customers.phone, data.phone))
        .limit(1);
      let customerId = existingCustomer[0]?.id;
      if (customerId) {
        await tx
          .update(customers)
          .set({ name: data.customerName, email: data.email ?? "", address: data.address, district: data.district, updatedAt: new Date() })
          .where(eq(customers.id, customerId));
      } else {
        const inserted = await tx
          .insert(customers)
          .values({
            name: data.customerName,
            phone: data.phone,
            email: data.email ?? "",
            address: data.address,
            district: data.district,
          })
          .returning({ id: customers.id });
        customerId = inserted[0]?.id;
      }

      const reference = generateOrderReference();
      const insertedOrder = await tx
        .insert(orders)
        .values({
          reference,
          customerId: customerId ?? null,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email ?? "",
          address: data.address,
          district: data.district,
          instructions: data.instructions ?? "",
          paymentMethod: method.id,
          paymentStatus: "unpaid",
          status: "pending",
          channel: data.channel,
          subtotal,
          deliveryFee,
          total,
        })
        .returning({ id: orders.id, reference: orders.reference });
      const order = insertedOrder[0];
      if (!order) throw new Error("Could not create the order.");

      await tx.insert(orderItems).values(lineItems.map((item) => ({ ...item, orderId: order.id })));
      await tx.insert(orderStatusHistory).values({
        orderId: order.id,
        status: "pending",
        note: data.channel === "whatsapp" ? "Order created via WhatsApp checkout" : "Order placed online · awaiting confirmation",
      });

      for (const item of lineItems) {
        await tx
          .update(products)
          .set({ stock: sql`GREATEST(${products.stock} - ${item.quantity}, 0)`, updatedAt: new Date() })
          .where(eq(products.id, item.productId));
      }

      return { reference: order.reference, total, subtotal, deliveryFee, lineItems };
    });

    const summary = [
      `Hello ${settings.brand.name}, I have placed order ${result.reference}.`,
      "",
      ...result.lineItems.map((item) => `• ${item.name} × ${item.quantity} · ${formatMoney(item.lineTotal, settings.brand)}`),
      "",
      `Subtotal: ${formatMoney(result.subtotal, settings.brand)}`,
      `Delivery: ${result.deliveryFee === 0 ? "Free" : formatMoney(result.deliveryFee, settings.brand)}`,
      `Total: ${formatMoney(result.total, settings.brand)}`,
      `Payment method: ${method.label}`,
      `Deliver to: ${data.address}, ${data.district}`,
      `Phone: ${data.phone}`,
      "",
      "Please confirm my order.",
    ].join("\n");

    // Email is best-effort: a provider failure never blocks the order.
    const emailResults = await Promise.allSettled([
      sendOrderConfirmation({
        reference: result.reference,
        customerName: data.customerName,
        email: data.email ?? "",
        phone: data.phone,
        address: data.address,
        district: data.district,
        paymentMethod: method.label,
        subtotal: result.subtotal,
        deliveryFee: result.deliveryFee,
        total: result.total,
        items: result.lineItems.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
        instructions: data.instructions ?? "",
      }),
      sendOrderNotificationToOwner({
        reference: result.reference,
        customerName: data.customerName,
        phone: data.phone,
        email: data.email ?? "",
        total: result.total,
        district: data.district,
        paymentMethod: method.label,
        channel: data.channel,
      }),
    ]);
    emailResults.forEach((result) => {
      if (result.status === "rejected") console.error("[checkout] Order email failed:", result.reason);
      else if (!result.value.sent && result.value.skipped !== "disabled" && result.value.skipped !== "no-email" && result.value.skipped !== "no-customer-email") {
        console.error("[checkout] Order email was not sent:", result.value.error ?? result.value.skipped ?? "unknown error");
      }
    });

    return Response.json({
      ok: true,
      reference: result.reference,
      total: result.total,
      whatsappUrl: whatsappLink(settings.brand.whatsapp, summary),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "We could not create your order.";
    return Response.json({ ok: false, error: message }, { status: 422 });
  }
}
