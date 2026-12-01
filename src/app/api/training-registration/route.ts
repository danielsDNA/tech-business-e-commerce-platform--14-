import { z } from "zod";
import { db } from "@/db";
import { trainingRegistrations } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  courseId: z.string().uuid().optional().or(z.literal("")),
  mode: z.enum(["online", "physical", "hybrid"]).default("online"),
  message: z.string().trim().max(1500).optional().default(""),
});

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "training"), { limit: 6, windowMs: 60_000 });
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
    return Response.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 422 });
  }

  try {
    await db.insert(trainingRegistrations).values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email ?? "",
      courseId: parsed.data.courseId || null,
      mode: parsed.data.mode,
      message: parsed.data.message ?? "",
      status: "new",
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "We could not save your registration. Please WhatsApp us." }, { status: 500 });
  }
}
