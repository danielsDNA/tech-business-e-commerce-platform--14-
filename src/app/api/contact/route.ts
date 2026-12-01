import { z } from "zod";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendInquiryAcknowledgement, sendInquiryNotification } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().max(160).optional().default("Website inquiry"),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "contact"), { limit: 6, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many messages. Please try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form fields." },
      { status: 422 },
    );
  }

  try {
    await db.insert(messages).values({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      subject: parsed.data.subject || "Website inquiry",
      message: parsed.data.message,
      status: "new",
    });
    await Promise.allSettled([
      sendInquiryNotification({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone ?? "",
        subject: parsed.data.subject || "Website inquiry",
        message: parsed.data.message,
      }),
      sendInquiryAcknowledgement({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject || "Website inquiry",
      }),
    ]);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "We could not save your message. Please email us directly." }, { status: 500 });
  }
}
