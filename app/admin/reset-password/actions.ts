"use server";

import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";

import { findUserForResetToken } from "@/lib/account/password-reset";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/account/schema";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

const EXPIRED = "This reset link has expired or was already used. Request a new one.";

export async function resetPassword(token: string, values: ResetPasswordValues) {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const user = await findUserForResetToken(token);
  if (!user) return { error: EXPIRED };

  const passwordHash = await hash(parsed.data.newPassword, 12);
  // Matching on the old hash makes the link single-use even if two requests race.
  const updated = await db
    .update(users)
    .set({ passwordHash })
    .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)))
    .returning({ id: users.id });

  if (updated.length === 0) return { error: EXPIRED };
  return { success: true };
}
