import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderStatusHistory, orders } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { uploadPaymentProof } from "@/lib/storage";

/**
 * Accepts a customer's payment screenshot for an existing order.
 *
 * Safety rules:
 *  - only still images (JPG/PNG/WEBP/AVIF); no executables, archives, SVG or HTML
 *  - 5 MB limit
 *  - the order is located by reference AND matched to the phone or email used
 *    at checkout, so a reference alone cannot be used to attach or view files
 *  - the file is re-named with a random UUID and served from /uploads/proofs
 *  - payment status stays "unpaid" until an administrator verifies it
 */
const ALLOWED = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);
const MAX_BYTES = 5 * 1024 * 1024;

function normalise(value: string) {
  return value.toLowerCase().replace(/[\s\-()+]/g, "");
}

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "payment-proof"), { limit: 6, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many uploads. Please try again in a minute." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Invalid upload." }, { status: 400 });
  }

  const reference = String(formData.get("reference") ?? "").trim().toUpperCase();
  const contact = String(formData.get("contact") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);
  const file = formData.get("file");

  if (!reference || !contact) {
    return Response.json({ ok: false, error: "Enter your order reference and the phone or email used at checkout." }, { status: 422 });
  }
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "Attach a screenshot of your payment." }, { status: 422 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "Screenshots must be 5MB or smaller." }, { status: 413 });
  }
  const extension = ALLOWED.get(file.type);
  if (!extension) {
    return Response.json({ ok: false, error: "Upload an image (JPG, PNG, WEBP or AVIF). Other file types are rejected." }, { status: 415 });
  }

  const rows = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1);
  const order = rows[0];
  const notFound = Response.json(
    { ok: false, error: "We could not match that reference with those contact details." },
    { status: 404 },
  );
  if (!order) return notFound;

  const contactValue = normalise(contact);
  const matchesPhone = normalise(order.phone) === contactValue || normalise(order.phone).endsWith(contactValue);
  const matchesEmail = Boolean(order.email) && normalise(order.email) === contactValue;
  if (!matchesPhone && !matchesEmail) return notFound;

  if (order.status === "cancelled") {
    return Response.json({ ok: false, error: "This order was cancelled. Please contact us." }, { status: 409 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `${randomUUID()}.${extension}`;
  let url = await uploadPaymentProof(fileName, file.type, buffer);
  if (!url) {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "proofs");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), buffer);
    url = `/uploads/proofs/${fileName}`;
  }

  await db
    .update(orders)
    .set({
      paymentProofUrl: url,
      paymentProofNote: note,
      paymentProofUploadedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, order.id));

  await db.insert(orderStatusHistory).values({
    orderId: order.id,
    status: order.status,
    note: `Payment screenshot received${note ? `: ${note}` : ""}. Awaiting verification.`,
  });

  return Response.json({
    ok: true,
    url,
    message: "Screenshot received. We will verify it and confirm your order on WhatsApp.",
  });
}
