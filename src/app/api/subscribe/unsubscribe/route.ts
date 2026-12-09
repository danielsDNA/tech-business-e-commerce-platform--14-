import { eq } from "drizzle-orm";
import { db } from "@/db";
import { subscribers } from "@/db/schema";

const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const page = (content: string, status = 200) => new Response(
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email preferences</title><body style="margin:0;background:#f4f6f8;font-family:Arial,sans-serif;color:#1c2733"><main style="max-width:520px;margin:12vh auto;padding:32px;background:#fff;border:1px solid #dfe4ea;border-radius:12px">${content}</main></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
);

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!TOKEN.test(token)) return page("<h1>Invalid unsubscribe link</h1><p>Please contact us if you need help with email preferences.</p>", 400);
  const subscriber = (await db.select({ id: subscribers.id, isActive: subscribers.isActive })
    .from(subscribers).where(eq(subscribers.unsubscribeToken, token)).limit(1))[0];
  if (!subscriber) return page("<h1>Link not found</h1><p>This email preference link is no longer valid.</p>", 404);
  if (!subscriber.isActive) return page("<h1>Already unsubscribed</h1><p>You will not receive further campaign emails from us.</p>");
  return page(`<h1>Unsubscribe from email updates?</h1><p>Confirm below to stop receiving marketing emails. Transactional messages about requests or orders may still be sent.</p><form method="post"><input type="hidden" name="token" value="${token}"><button type="submit" style="border:0;border-radius:6px;padding:12px 18px;background:#b4232d;color:white;font-weight:700;cursor:pointer">Confirm unsubscribe</button></form>`);
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return page("<h1>Invalid request</h1><p>Please reopen the unsubscribe link and try again.</p>", 400);
  }
  const token = String(formData.get("token") ?? "");
  if (!TOKEN.test(token)) return page("<h1>Invalid unsubscribe link</h1><p>Please contact us if you need help with email preferences.</p>", 400);
  const result = await db.update(subscribers).set({ isActive: false, updatedAt: new Date() })
    .where(eq(subscribers.unsubscribeToken, token)).returning({ id: subscribers.id });
  if (!result.length) return page("<h1>Link not found</h1><p>This email preference link is no longer valid.</p>", 404);
  return page("<h1>You are unsubscribed</h1><p>You will not receive further marketing emails from us. Transactional messages about requests or orders may still be sent.</p>");
}
