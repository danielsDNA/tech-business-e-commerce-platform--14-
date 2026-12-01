import { z } from "zod";
import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendSubscriptionWelcome } from "@/lib/email";

const schema = z.object({
  email: z.string().trim().email().max(180),
  source: z.string().trim().max(40).optional().default("website"),
});

/** Newsletter signup: stored for future campaigns and welcomed by Resend. */
export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "subscribe"), { limit: 5, windowMs: 60_000 });
  if (!limit.ok) {
    return Response.json({ ok: false, error: "Too many attempts. Please try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 422 });
  }

  try {
    await db
      .insert(subscribers)
      .values({ email: parsed.data.email.toLowerCase(), source: parsed.data.source ?? "website" })
      .onConflictDoUpdate({
        target: subscribers.email,
        set: { isActive: true, updatedAt: new Date() },
      });
    await sendSubscriptionWelcome(parsed.data.email.toLowerCase(), parsed.data.source ?? "website").catch(() => undefined);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "We could not save that email. Please try again." }, { status: 500 });
  }
}
