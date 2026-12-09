import { z } from "zod";
import { db } from "@/db";
import { trainingCourses, trainingRegistrations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendTrainingRegistrationEmails } from "@/lib/email";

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
    const course = parsed.data.courseId
      ? (await db.select({ title: trainingCourses.title }).from(trainingCourses).where(eq(trainingCourses.id, parsed.data.courseId)).limit(1))[0]
      : undefined;
    await db.insert(trainingRegistrations).values({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email ?? "",
      courseId: parsed.data.courseId || null,
      mode: parsed.data.mode,
      message: parsed.data.message ?? "",
      status: "new",
    });
    await sendTrainingRegistrationEmails({
      name: parsed.data.name,
      email: parsed.data.email ?? "",
      phone: parsed.data.phone,
      courseTitle: course?.title ?? "",
      mode: parsed.data.mode,
    }).catch((error) => {
      console.error("[email] Could not send training registration notices:", error);
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[training-registration] Could not save registration:", error);
    return Response.json({ ok: false, error: "We could not save your registration. Please WhatsApp us." }, { status: 500 });
  }
}
