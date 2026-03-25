"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  accounts,
  accountSettings,
  dayTypeMultipliers,
  taxBrackets,
  pagibigContributionTable,
  sssContributionTable,
  philhealthContributionTable,
  holidays,
} from "@/lib/db/schema";
import { createAccountSchema, updateAccountSchema } from "@/lib/validations/account";
import type { CreateAccountInput, UpdateAccountInput } from "@/lib/validations/account";
import {
  DEFAULT_DAY_TYPE_MULTIPLIERS,
  DEFAULT_TAX_BRACKETS_2026,
  DEFAULT_PAGIBIG_BRACKETS,
  DEFAULT_SSS_BRACKETS_2026,
  DEFAULT_PHILHEALTH_BRACKETS_2026,
} from "@/lib/db/seed/default-config";
import { PH_HOLIDAYS_2026 } from "@/lib/db/seed/ph-holidays-2026";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createAccount(input: CreateAccountInput): Promise<ActionResult> {
  await requireRole("super_admin");

  const parsed = createAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    const [account] = await db.insert(accounts).values(parsed.data).returning();
    if (!account) {
      return { success: false, error: "Failed to create account" };
    }

    // Auto-seed default configuration
    const year = new Date().getFullYear();
    const accountId = account.id;

    await db.insert(accountSettings).values({
      accountId,
      workingDaysPerMonth: 26,
      standardHoursPerDay: 8,
      nightDiffStart: "22:00",
      nightDiffEnd: "06:00",
      nightDiffRate: "0.1000",
      payrollFrequency: "monthly",
    });

    await db.insert(dayTypeMultipliers).values(
      DEFAULT_DAY_TYPE_MULTIPLIERS.map((m) => ({
        accountId,
        dayType: m.dayType,
        regularMultiplier: m.regularMultiplier,
        overtimeMultiplier: m.overtimeMultiplier,
        effectiveYear: year,
      })),
    );

    await db.insert(taxBrackets).values(
      DEFAULT_TAX_BRACKETS_2026.map((t) => ({
        accountId,
        minIncome: t.minIncome,
        maxIncome: t.maxIncome,
        baseTax: t.baseTax,
        rate: t.rate,
        effectiveYear: year,
      })),
    );

    await db.insert(pagibigContributionTable).values(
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

    await db.insert(sssContributionTable).values(
      DEFAULT_SSS_BRACKETS_2026.map((s) => ({
        accountId,
        minSalary: s.minSalary,
        maxSalary: s.maxSalary,
        employeeShare: s.employeeShare,
        employerShare: s.employerShare,
        effectiveYear: year,
      })),
    );

    await db.insert(philhealthContributionTable).values(
      DEFAULT_PHILHEALTH_BRACKETS_2026.map((ph) => ({
        accountId,
        minSalary: ph.minSalary,
        maxSalary: ph.maxSalary,
        premiumRate: ph.premiumRate,
        effectiveYear: year,
      })),
    );

    // Seed PH national holidays
    await db.insert(holidays).values(
      PH_HOLIDAYS_2026.map((h) => ({
        accountId,
        name: h.name,
        date: h.date,
        type: h.type,
        year: parseInt(h.date.substring(0, 4), 10),
      })),
    );

    revalidatePath("/super-admin/accounts");
    redirect(`/super-admin/accounts/${account.id}`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { success: false, error: "Failed to create account" };
  }
}

export async function updateAccount(input: UpdateAccountInput): Promise<ActionResult> {
  await requireRole("super_admin");

  const parsed = updateAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { id, ...data } = parsed.data;

  try {
    await db
      .update(accounts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(accounts.id, id));

    revalidatePath("/super-admin/accounts");
    revalidatePath(`/super-admin/accounts/${id}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update account" };
  }
}

export async function getAccounts(): Promise<(typeof accounts.$inferSelect)[]> {
  await requireRole("super_admin");
  return db.select().from(accounts).orderBy(accounts.name);
}

export async function getAccountById(
  id: string,
): Promise<typeof accounts.$inferSelect | undefined> {
  await requireRole("super_admin");
  const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
  return account;
}
