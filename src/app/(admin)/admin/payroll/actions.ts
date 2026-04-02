"use server";

import { revalidatePath } from "next/cache";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { payrollPeriods, payrollEntries, employees } from "@/lib/db/schema";
import { createPayrollPeriodSchema } from "@/lib/validations/payroll";
import type { CreatePayrollPeriodInput } from "@/lib/validations/payroll";
import { requireRole } from "@/lib/supabase/role";
import { computePayroll, approvePayroll, markPayrollPaid } from "@/lib/payroll/engine";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createPayrollPeriod(input: CreatePayrollPeriodInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = createPayrollPeriodSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    await db.insert(payrollPeriods).values({
      accountId: user.accountId!,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      createdBy: user.id,
    });

    revalidatePath("/admin/payroll");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message.includes("unique")) {
      return { success: false, error: "A payroll period with these dates already exists" };
    }
    return { success: false, error: "Failed to create payroll period" };
  }
}

export async function getPayrollPeriods() {
  const user = await requireRole("admin");

  return db
    .select()
    .from(payrollPeriods)
    .where(eq(payrollPeriods.accountId, user.accountId!))
    .orderBy(desc(payrollPeriods.startDate));
}

export async function getPayrollPeriod(id: string) {
  const user = await requireRole("admin");

  const [period] = await db
    .select()
    .from(payrollPeriods)
    .where(and(eq(payrollPeriods.id, id), eq(payrollPeriods.accountId, user.accountId!)));

  return period;
}

export async function getPayrollEntries(periodId: string) {
  const user = await requireRole("admin");

  const rows = await db
    .select({
      entry: payrollEntries,
      employeeFirstName: employees.firstName,
      employeeLastName: employees.lastName,
    })
    .from(payrollEntries)
    .innerJoin(employees, eq(payrollEntries.employeeId, employees.id))
    .where(
      and(
        eq(payrollEntries.payrollPeriodId, periodId),
        eq(payrollEntries.accountId, user.accountId!),
      ),
    )
    .orderBy(employees.lastName, employees.firstName);

  return rows;
}

export async function triggerComputation(periodId: string): Promise<ActionResult> {
  const user = await requireRole("admin");

  try {
    await computePayroll(user.accountId!, periodId);
    revalidatePath(`/admin/payroll/${periodId}`);
    revalidatePath("/admin/payroll");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Computation failed" };
  }
}

export async function approvePayrollPeriod(periodId: string): Promise<ActionResult> {
  const user = await requireRole("admin");

  try {
    await approvePayroll(user.accountId!, periodId, user.id);
    revalidatePath(`/admin/payroll/${periodId}`);
    revalidatePath("/admin/payroll");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Approval failed" };
  }
}

export async function markPayrollPeriodPaid(periodId: string): Promise<ActionResult> {
  const user = await requireRole("admin");

  try {
    await markPayrollPaid(user.accountId!, periodId);
    revalidatePath(`/admin/payroll/${periodId}`);
    revalidatePath("/admin/payroll");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Failed to mark as paid" };
  }
}
