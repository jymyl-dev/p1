/**
 * Seed script for the payroll system.
 *
 * Usage: npx tsx src/lib/db/seed/index.ts
 *
 * Seeds:
 * 1. A default super_admin account in Supabase Auth + users table
 * 2. Default configuration templates used when creating new accounts
 */

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../schema";
import {
  DEFAULT_DAY_TYPE_MULTIPLIERS,
  DEFAULT_TAX_BRACKETS_2026,
  DEFAULT_PAGIBIG_BRACKETS,
  DEFAULT_SSS_BRACKETS_2026,
  DEFAULT_PHILHEALTH_BRACKETS_2026,
} from "./default-config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function seedAccountConfig(accountId: string, year: number): Promise<void> {
  console.log(`  Seeding config for account ${accountId}...`);

  // Account Settings
  await db.insert(schema.accountSettings).values({
    accountId,
    workingDaysPerMonth: 26,
    standardHoursPerDay: 8,
    nightDiffStart: "22:00",
    nightDiffEnd: "06:00",
    nightDiffRate: "0.1000",
    payrollFrequency: "monthly",
  });

  // Day Type Multipliers
  await db.insert(schema.dayTypeMultipliers).values(
    DEFAULT_DAY_TYPE_MULTIPLIERS.map((m) => ({
      accountId,
      dayType: m.dayType,
      regularMultiplier: m.regularMultiplier,
      overtimeMultiplier: m.overtimeMultiplier,
      effectiveYear: year,
    })),
  );

  // Tax Brackets
  await db.insert(schema.taxBrackets).values(
    DEFAULT_TAX_BRACKETS_2026.map((t) => ({
      accountId,
      minIncome: t.minIncome,
      maxIncome: t.maxIncome,
      baseTax: t.baseTax,
      rate: t.rate,
      effectiveYear: year,
    })),
  );

  // Pag-IBIG
  await db.insert(schema.pagibigContributionTable).values(
    DEFAULT_PAGIBIG_BRACKETS.map((p) => ({
      accountId,
      minSalary: p.minSalary,
      maxSalary: p.maxSalary,
      employeeRate: p.employeeRate,
      employerRate: p.employerRate,
      employeeMax: p.employeeMax,
      employerMax: p.employerMax,
      effectiveYear: year,
    })),
  );

  // SSS
  await db.insert(schema.sssContributionTable).values(
    DEFAULT_SSS_BRACKETS_2026.map((s) => ({
      accountId,
      minSalary: s.minSalary,
      maxSalary: s.maxSalary,
      employeeShare: s.employeeShare,
      employerShare: s.employerShare,
      effectiveYear: year,
    })),
  );

  // PhilHealth
  await db.insert(schema.philhealthContributionTable).values(
    DEFAULT_PHILHEALTH_BRACKETS_2026.map((ph) => ({
      accountId,
      minSalary: ph.minSalary,
      maxSalary: ph.maxSalary,
      premiumRate: ph.premiumRate,
      effectiveYear: year,
    })),
  );

  console.log("  Config seeded successfully.");
}

async function main(): Promise<void> {
  console.log("Starting seed...\n");

  // 1. Create a demo account
  const [demoAccount] = await db
    .insert(schema.accounts)
    .values({
      name: "Demo Company",
      tinNumber: "000-000-000-000",
      address: "Manila, Philippines",
    })
    .returning();

  if (!demoAccount) {
    console.error("Failed to create demo account");
    process.exit(1);
  }

  console.log(`Created demo account: ${demoAccount.id}`);

  // 2. Seed default config for the demo account
  await seedAccountConfig(demoAccount.id, 2026);

  // 3. Create super_admin user record
  // NOTE: You must first create the auth user in Supabase Dashboard or via:
  //   supabase.auth.admin.createUser({ email, password, ... })
  // Then insert the corresponding row here with the auth user's UUID.
  console.log("\n--- IMPORTANT ---");
  console.log("To complete setup, create a super_admin auth user in Supabase and run:");
  console.log(`  INSERT INTO users (id, role, email, full_name) VALUES ('<auth-user-uuid>', 'super_admin', 'admin@example.com', 'Super Admin');`);
  console.log("-----------------\n");

  console.log("Seed complete!");
  await client.end();
}

main().catch((err: unknown) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

// Export for reuse when creating new accounts in the app
export { seedAccountConfig };
