"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { createResetToken } from "@/lib/account/password-reset";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/account/schema";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getResendClient } from "@/lib/email/resend";

async function siteOrigin(): Promise<string> {
  // Prefer the configured URL so a spoofed Host header can't redirect the link.
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Emails a one-hour reset link when the address belongs to an admin. The
 * answer is the same either way, so the form can't be used to find accounts.
 */
export async function requestPasswordReset(values: ForgotPasswordValues) {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  const resend = getResendClient();
  if (!resend) {
    console.error("[forgot-password] RESEND_API_KEY is not set; no reset email can be sent.");
    return { error: "Password reset email isn't set up on this site yet." };
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });

  if (user) {
    const link = `${await siteOrigin()}/admin/reset-password?token=${encodeURIComponent(createResetToken(user))}`;
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "Website <onboarding@resend.dev>",
        to: user.email,
        subject: "Reset your website password",
        text: [
          `Hi${user.name ? ` ${user.name.split(" ")[0]}` : ""},`,
          "",
          "Someone asked to reset the password for your website admin. To choose a new one, open this link:",
          "",
          link,
          "",
          "The link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email and your password stays the same.",
        ].join("\n"),
      });
    } catch (error) {
      console.error("[forgot-password] failed to send reset email", error);
      return { error: "We couldn't send the email. Please try again in a few minutes." };
    }
  }

  return { success: true };
}
