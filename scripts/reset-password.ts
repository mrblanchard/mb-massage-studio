/**
 * Backup way to reset an admin password when email isn't working.
 *   npm run reset-password -- you@example.com
 * Needs DATABASE_URL in .env (copy it from the Neon dashboard). Prints a new
 * random password; change it later from Admin -> Account.
 */
import "dotenv/config";

import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";

import { db } from "../lib/db";
import { users } from "../lib/db/schema";

async function main() {
  const email = process.argv[2]?.toLowerCase().trim();
  if (!email) {
    const all = await db.select({ email: users.email }).from(users);
    console.log("Usage: npm run reset-password -- <email>\nAdmin accounts:");
    for (const u of all) console.log(`  ${u.email}`);
    return;
  }

  const password = randomBytes(9).toString("base64url");
  const updated = await db
    .update(users)
    .set({ passwordHash: await hash(password, 12) })
    .where(eq(users.email, email))
    .returning({ email: users.email });

  if (updated.length === 0) {
    console.error(`No admin account with the email ${email}.`);
    process.exitCode = 1;
    return;
  }
  console.log(`New password for ${email}: ${password}`);
}

main().then(() => process.exit());
