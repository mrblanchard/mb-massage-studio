import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { findUserForResetToken } from "@/lib/account/password-reset";

import { ResetPasswordForm } from "./reset-password-form";

export const metadata = { title: "Reset password", robots: { index: false } };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token: raw } = await searchParams;
  const token = typeof raw === "string" ? raw : "";
  const valid = token ? !!(await findUserForResetToken(token)) : false;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Choose a new password</CardTitle>
          <CardDescription>
            {valid
              ? "Pick a password with at least 8 characters."
              : "This reset link has expired or was already used."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {valid ? (
            <ResetPasswordForm token={token} />
          ) : (
            <p className="text-sm">
              <Link href="/admin/forgot-password" className="underline">
                Send a new reset link
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
