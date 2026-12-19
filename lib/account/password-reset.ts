import { createHmac, timingSafeEqual } from "node:crypto";

import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

/** How long a reset link stays valid. */
export const RESET_LINK_TTL_MS = 60 * 60 * 1000;

type ResetUser = { id: string; passwordHash: string };

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET must be set to create password reset links.");
  }
  return secret;
}

/**
 * The signature covers the user's current password hash, so a link stops
 * working the moment the password changes: it can only be used once, and
 * any older links die with it.
 */
function sign(userId: string, expiresAt: number, passwordHash: string): string {
  return createHmac("sha256", getSecret())
    .update(`password-reset:${userId}:${expiresAt}:${passwordHash}`)
    .digest("base64url");
}

export function createResetToken(user: ResetUser, now = Date.now()): string {
  const expiresAt = now + RESET_LINK_TTL_MS;
  return `${user.id}.${expiresAt}.${sign(user.id, expiresAt, user.passwordHash)}`;
}

/** Checks a token against the user's current password hash, without touching the database. */
export function isResetTokenValidFor(token: string, user: ResetUser, now = Date.now()): boolean {
  const [userId, expiresRaw, signature] = token.split(".");
  if (!userId || !expiresRaw || !signature || userId !== user.id) return false;

  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < now) return false;

  const expected = Buffer.from(sign(userId, expiresAt, user.passwordHash));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Returns the user a reset token belongs to, or null when it is invalid, used or expired. */
export async function findUserForResetToken(token: string) {
  const userId = token.split(".")[0];
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId)) return null;

  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user || !isResetTokenValidFor(token, user)) return null;
  return user;
}
