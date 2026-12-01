import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, profiles } from "@/db/schema";

export const SESSION_COOKIE = "dmp_admin_session";

/**
 * Session tokens are stored in the database. When ADMIN_SESSION_SECRET is set
 * the cookie value is additionally signed (HMAC-SHA256) so a tampered token is
 * rejected before it ever reaches the database. Leaving the secret blank keeps
 * the database-only behaviour.
 */
function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function signToken(token: string) {
  const secret = sessionSecret();
  if (!secret) return token;
  return `${token}.${createHmac("sha256", secret).update(token).digest("base64url")}`;
}

function verifyToken(raw: string): string | null {
  const secret = sessionSecret();
  if (!secret) return raw;
  const [token, signature] = raw.split(".");
  if (!token || !signature) return null;
  const expected = createHmac("sha256", secret).update(token).digest("base64url");
  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? token : null;
  } catch {
    return null;
  }
}
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/** Hash a password with scrypt (salt + derived key). Portable, no native deps. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${key}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = (stored || "").split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, key] = parts;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(key, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Guarantees the single administrator account exists using explicitly
 * configured credentials.
 */
export async function ensureAdminProfile() {
  const existing = await db.select({ id: profiles.id }).from(profiles).limit(1);
  if (existing.length > 0) return;
  const email = (process.env.ADMIN_EMAIL || "admin@danielsmrp.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("Set ADMIN_PASSWORD to a unique password of at least 12 characters");
  }
  await db
    .insert(profiles)
    .values({
      email,
      passwordHash: hashPassword(password),
      fullName: "DanielsMrP Administrator",
      role: "admin",
    })
    .onConflictDoNothing();
}

export async function createSession(profileId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(adminSessions).values({ token, profileId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, signToken(token), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const token = raw ? verifyToken(raw) ?? raw : null;
  if (token) {
    await db.delete(adminSessions).where(eq(adminSessions.token, token)).catch(() => undefined);
  }
  jar.delete(SESSION_COOKIE);
}

export type CurrentAdmin = { id: string; email: string; fullName: string; role: string };

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  try {
    const jar = await cookies();
    const raw = jar.get(SESSION_COOKIE)?.value;
    if (!raw) return null;
    const token = verifyToken(raw);
    if (!token) return null;
    const rows = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        role: profiles.role,
      })
      .from(adminSessions)
      .innerJoin(profiles, eq(profiles.id, adminSessions.profileId))
      .where(and(eq(adminSessions.token, token), gt(adminSessions.expiresAt, new Date())))
      .limit(1);
    const admin = rows[0];
    if (!admin || admin.role !== "admin") return null;
    return admin;
  } catch {
    return null;
  }
});

export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/control-room/login");
  return admin;
}

/** Server-side guard for route handlers: returns a 401 response when unauthorised. */
export async function requireAdminApi() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      admin: null,
      response: Response.json({ ok: false, error: "Unauthorized" }, { status: 401 }),
    } as const;
  }
  return { admin, response: null } as const;
}
