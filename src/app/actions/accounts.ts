"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  accounts,
  users,
  accountSettings,
  dayTypeMultipliers,
  taxBrackets,
  pagibigContributionTable,
  sssContributionTable,
  philhealthContributionTable,
  holidays,
} from "@/lib/db/schema";
import { directAccountCreationSchema } from "@/lib/validations/auth";
import type { DirectAccountCreationInput } from "@/lib/validations/auth";
import {
  DEFAULT_DAY_TYPE_MULTIPLIERS,
  DEFAULT_TAX_BRACKETS_2026,
  DEFAULT_PAGIBIG_BRACKETS,
  DEFAULT_SSS_BRACKETS_2026,
  DEFAULT_PHILHEALTH_BRACKETS_2026,
} from "@/lib/db/seed/default-config";
import { PH_HOLIDAYS_2026 } from "@/lib/db/seed/ph-holidays-2026";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
  accountId?: string;
}

/**
 * Direct Account Creation — super admin creates a company + initial admin user
 * in a single action. The handle_new_user trigger on auth.users will also
 * insert a row into public.profiles with the role and account_id from metadata.
 */
export async function directAccountCreation(
  input: DirectAccountCreationInput,
): Promise<ActionResult> {
  await requireRole("super_admin");

  const parsed = directAccountCreationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const {
    companyName,
    tinNumber,
    address,
    adminEmail,
    adminPassword,
    adminFullName,
    adminRole,
  } = parsed.data;

  let accountId: string | undefined;

  try {
    // 1. Create the account
    const [account] = await db
      .insert(accounts)
      .values({ name: companyName, tinNumber, address: address ?? null })
      .returning();

    if (!account) {
      return { success: false, error: "Failed to create account" };
    }

    accountId = account.id;

    // 2. Seed default configuration for the new account
    const year = new Date().getFullYear();

    await Promise.all([
      db.insert(accountSettings).values({
        accountId,
        workingDaysPerMonth: 26,
        standardHoursPerDay: 8,
        nightDiffStart: "22:00",
        nightDiffEnd: "06:00",
        nightDiffRate: "0.1000",
        payrollFrequency: "monthly",
      }),

      db.insert(dayTypeMultipliers).values(
        DEFAULT_DAY_TYPE_MULTIPLIERS.map((m) => ({
          accountId: accountId!,
          dayType: m.dayType,
          regularMultiplier: m.regularMultiplier,
          overtimeMultiplier: m.overtimeMultiplier,
          effectiveYear: year,
        })),
      ),

      db.insert(taxBrackets).values(
        DEFAULT_TAX_BRACKETS_2026.map((t) => ({
          accountId: accountId!,
          minIncome: t.minIncome,
          maxIncome: t.maxIncome,
          baseTax: t.baseTax,
          rate: t.rate,
          effectiveYear: year,
        })),
      ),

      db.insert(pagibigContributionTable).values(
        DEFAULT_PAGIBIG_BRACKETS.map((p) => ({
          accountId: accountId!,
          minSalary: p.minSalary,
          maxSalary: p.maxSalary,
          employeeRate: p.employeeRate,
          employerRate: p.employerRate,
          employeeMax: p.employeeMax,
          employerMax: p.employerMax,
          effectiveYear: year,
        })),
      ),

      db.insert(sssContributionTable).values(
        DEFAULT_SSS_BRACKETS_2026.map((s) => ({
          accountId: accountId!,
          minSalary: s.minSalary,
          maxSalary: s.maxSalary,
          employeeShare: s.employeeShare,
          employerShare: s.employerShare,
          effectiveYear: year,
        })),
      ),

      db.insert(philhealthContributionTable).values(
        DEFAULT_PHILHEALTH_BRACKETS_2026.map((ph) => ({
          accountId: accountId!,
          minSalary: ph.minSalary,
          maxSalary: ph.maxSalary,
          premiumRate: ph.premiumRate,
          effectiveYear: year,
        })),
      ),

      db.insert(holidays).values(
        PH_HOLIDAYS_2026.map((h) => ({
          accountId: accountId!,
          name: h.name,
          date: h.date,
          type: h.type,
          year: parseInt(h.date.substring(0, 4), 10),
        })),
      ),
    ]);

    // 3. Create the admin auth user via Supabase Admin API
    //    Passing account_id and role in user_metadata so the handle_new_user
    //    trigger can sync them into public.profiles.
    const supabaseAdmin = createAdminClient();

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: {
          full_name: adminFullName,
          user_role: adminRole,
          account_id: accountId,
        },
        app_metadata: {
          user_role: adminRole,
          account_id: accountId,
        },
      });

    if (authError || !authData.user) {
      return {
        success: false,
        error: authError?.message ?? "Failed to create admin user",
        accountId,
      };
    }

    // 4. Insert into the app-level users table (mirrors profiles for Drizzle queries)
    await db.insert(users).values({
      id: authData.user.id,
      email: adminEmail,
      fullName: adminFullName,
      role: adminRole,
      accountId,
    });

    revalidatePath("/super-admin/accounts");
    revalidatePath("/super-admin/users");

    return { success: true, accountId };
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { success: false, error: "Failed to create account" };
  }
}
