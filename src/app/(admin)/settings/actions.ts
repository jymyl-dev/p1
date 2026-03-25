"use server";

import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  accountSettings,
  sssContributionTable,
  philhealthContributionTable,
  pagibigContributionTable,
  taxBrackets,
  dayTypeMultipliers,
} from "@/lib/db/schema";
import { updateAccountSettingsSchema } from "@/lib/validations/account-settings";
import type { UpdateAccountSettingsInput } from "@/lib/validations/account-settings";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
}

// ---------------------------------------------------------------------------
// Account Settings (payroll config)
// ---------------------------------------------------------------------------

export async function getAccountSettings(): Promise<
  typeof accountSettings.$inferSelect | undefined
> {
  const user = await requireRole("admin");
  const [settings] = await db
    .select()
    .from(accountSettings)
    .where(eq(accountSettings.accountId, user.accountId!));
  return settings;
}

export async function updateSettings(input: UpdateAccountSettingsInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = updateAccountSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    await db
      .update(accountSettings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(accountSettings.accountId, user.accountId!));

    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update settings" };
  }
}

// ---------------------------------------------------------------------------
// Configuration table readers
// ---------------------------------------------------------------------------

export async function getSssTable(): Promise<(typeof sssContributionTable.$inferSelect)[]> {
  const user = await requireRole("admin");
  return db
    .select()
    .from(sssContributionTable)
    .where(eq(sssContributionTable.accountId, user.accountId!))
    .orderBy(sssContributionTable.minSalary);
}

export async function getPhilhealthTable(): Promise<
  (typeof philhealthContributionTable.$inferSelect)[]
> {
  const user = await requireRole("admin");
  return db
    .select()
    .from(philhealthContributionTable)
    .where(eq(philhealthContributionTable.accountId, user.accountId!))
    .orderBy(philhealthContributionTable.minSalary);
}

export async function getPagibigTable(): Promise<
  (typeof pagibigContributionTable.$inferSelect)[]
> {
  const user = await requireRole("admin");
  return db
    .select()
    .from(pagibigContributionTable)
    .where(eq(pagibigContributionTable.accountId, user.accountId!))
    .orderBy(pagibigContributionTable.minSalary);
}

export async function getTaxBrackets(): Promise<(typeof taxBrackets.$inferSelect)[]> {
  const user = await requireRole("admin");
  return db
    .select()
    .from(taxBrackets)
    .where(eq(taxBrackets.accountId, user.accountId!))
    .orderBy(taxBrackets.minIncome);
}

export async function getDayTypeMultipliers(): Promise<
  (typeof dayTypeMultipliers.$inferSelect)[]
> {
  const user = await requireRole("admin");
  return db
    .select()
    .from(dayTypeMultipliers)
    .where(eq(dayTypeMultipliers.accountId, user.accountId!))
    .orderBy(dayTypeMultipliers.dayType);
}

// ---------------------------------------------------------------------------
// Update day type multiplier
// ---------------------------------------------------------------------------

export async function updateDayTypeMultiplier(
  id: string,
  regularMultiplier: string,
  overtimeMultiplier: string,
): Promise<ActionResult> {
  const user = await requireRole("admin");

  try {
    await db
      .update(dayTypeMultipliers)
      .set({ regularMultiplier, overtimeMultiplier })
      .where(
        and(eq(dayTypeMultipliers.id, id), eq(dayTypeMultipliers.accountId, user.accountId!)),
      );

    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update multiplier" };
  }
}
