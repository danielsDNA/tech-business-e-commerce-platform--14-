import { z } from "zod";
import { db } from "@/db";
import { serviceRequests } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendServiceRequestEmails } from "@/lib/email";

const schema = z.object({
  serviceId: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  location: z.string().trim().max(160).optional().default(""),
  preferredContact: z.string().trim().max(40).optional().default("WhatsApp"),
  preferredDate: z.string().trim().max(20).optional().or(z.literal("")),
  budget: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().min(10).max(3000),
});

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "service-request"), { limit: 6, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many requests. Please try again shortly." }, { status: 429 });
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

  const data = parsed.data;
  try {
    await db.insert(serviceRequests).values({
      serviceId: data.serviceId || null,
      name: data.name,
      phone: data.phone,
      email: data.email ?? "",
      location: data.location ?? "",
      preferredContact: data.preferredContact ?? "WhatsApp",
      preferredDate: data.preferredDate || null,
      budget: data.budget ?? "",
      description: data.description,
      status: "new",
    });
    await sendServiceRequestEmails({ ...data, email: data.email ?? "" }).catch((error) => {
      console.error("[email] Could not send service request notices:", error);
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[service-request] Could not save request:", error);
    return Response.json({ ok: false, error: "We could not save your request. Please call or WhatsApp us." }, { status: 500 });
  }
}
