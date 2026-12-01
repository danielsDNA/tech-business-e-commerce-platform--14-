"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { createSession, destroySession, ensureAdminProfile, hashPassword, verifyPasswordHash } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`admin-login:${ip}`, { limit: 6, windowMs: 5 * 60_000, blockMs: 5 * 60_000 });
  if (!limit.ok) redirect("/control-room/login?error=rate");

  if (!email || !password) redirect("/control-room/login?error=missing");

  try {
    await ensureAdminProfile();
    const rows = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
    const profile = rows[0];
    if (!profile || !profile.isActive || !verifyPasswordHash(password, profile.passwordHash)) {
      redirect("/control-room/login?error=invalid");
    }
    await db.update(profiles).set({ lastLoginAt: new Date() }).where(eq(profiles.id, profile.id));
    await createSession(profile.id);
  } catch (error) {
    // redirect() throws internally · let it bubble up.
    const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";
    if ((error instanceof Error && error.message.includes("NEXT_REDIRECT")) || digest.startsWith("NEXT_REDIRECT")) throw error;
    redirect("/control-room/login?error=server");
  }

  redirect("/control-room");
}

export async function logoutAction() {
  await destroySession();
  redirect("/control-room/login");
}

export async function changePasswordAction(formData: FormData) {
  const jar = await cookies();
  if (!jar.get("dmp_admin_session")) redirect("/control-room/login");
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  if (next.length < 10) redirect("/control-room/settings?tab=security&error=weak");
  const rows = await db.select().from(profiles).limit(1);
  const profile = rows[0];
  if (!profile || !verifyPasswordHash(current, profile.passwordHash)) {
    redirect("/control-room/settings?tab=security&error=invalid");
  }
  await db.update(profiles).set({ passwordHash: hashPassword(next), updatedAt: new Date() }).where(eq(profiles.id, profile.id));
  redirect("/control-room/settings?tab=security&saved=password");
}
