/**
 * Seed script to create auth users via Supabase Admin API.
 *
 * Usage: npx tsx src/lib/db/seed/seed-users.ts
 *
 * Creates:
 * 1. A super_admin user
 * 2. An admin user (needs an account_id — prints SQL to run manually)
 * 3. An employee user (needs account_id + employee_id — prints SQL to run manually)
 *
 * Outputs SQL INSERT statements for the `users` table to run in SQL Editor.
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  console.error("Run with: npx dotenv -e .env.local -- npx tsx src/lib/db/seed/seed-users.ts");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface SeedUser {
  email: string;
  password: string;
  fullName: string;
  role: "super_admin" | "admin" | "employee";
}

const SEED_USERS: SeedUser[] = [
  {
    email: "superadmin@payroll.dev",
    password: "password123",
    fullName: "Super Admin",
    role: "super_admin",
  },
  {
    email: "admin@payroll.dev",
    password: "password123",
    fullName: "Admin User",
    role: "admin",
  },
  {
    email: "employee@payroll.dev",
    password: "password123",
    fullName: "Employee User",
    role: "employee",
  },
];

async function main(): Promise<void> {
  console.log("Creating seed users via Supabase Auth...\n");

  const sqlStatements: string[] = [];

  for (const seedUser of SEED_USERS) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: seedUser.email,
      password: seedUser.password,
      email_confirm: true,
      app_metadata: {
        user_role: seedUser.role,
      },
    });

    if (error) {
      console.error(`Failed to create ${seedUser.email}: ${error.message}`);
      continue;
    }

    console.log(`Created: ${seedUser.email} (${seedUser.role}) — ID: ${data.user.id}`);

    const accountIdValue = seedUser.role === "super_admin" ? "NULL" : "'<ACCOUNT_ID>'";

    sqlStatements.push(
      `INSERT INTO public.users (id, account_id, role, email, full_name) VALUES ('${data.user.id}', ${accountIdValue}, '${seedUser.role}', '${seedUser.email}', '${seedUser.fullName}');`,
    );
  }

  console.log("\n--- Run this SQL in Supabase SQL Editor ---\n");
  console.log(sqlStatements.join("\n"));
  console.log("\n--- Notes ---");
  console.log("- Replace <ACCOUNT_ID> with a real account UUID for admin and employee users.");
  console.log("- For the employee user, also set employee_id after creating an employee record.");
  console.log(`- All passwords are: password123`);
  console.log("---------------------------------------------\n");
}

main().catch((err: unknown) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
