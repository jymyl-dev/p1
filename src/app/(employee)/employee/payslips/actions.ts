"use server";

import { eq, and, or, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  payrollEntries,
  payrollPeriods,
  payrollEntryDeductions,
  users,
} from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";

async function getEmployeeId(userId: string): Promise<string | null> {
  const [user] = await db
    .select({ employeeId: users.employeeId })
    .from(users)
    .where(eq(users.id, userId));

  return user?.employeeId ?? null;
}

export async function getMyPayslips() {
  const authUser = await requireRole("employee");
  const employeeId = await getEmployeeId(authUser.id);
  if (!employeeId) return [];

  const rows = await db
    .select({
      entry: payrollEntries,
      startDate: payrollPeriods.startDate,
      endDate: payrollPeriods.endDate,
      periodStatus: payrollPeriods.status,
    })
    .from(payrollEntries)
    .innerJoin(payrollPeriods, eq(payrollEntries.payrollPeriodId, payrollPeriods.id))
    .where(
      and(
        eq(payrollEntries.employeeId, employeeId),
        or(eq(payrollPeriods.status, "approved"), eq(payrollPeriods.status, "paid")),
      ),
    )
    .orderBy(desc(payrollPeriods.startDate));

  return rows;
}

export async function getMyPayslipDetail(entryId: string) {
  const authUser = await requireRole("employee");
  const employeeId = await getEmployeeId(authUser.id);
  if (!employeeId) return null;

  const [row] = await db
    .select({
      entry: payrollEntries,
      startDate: payrollPeriods.startDate,
      endDate: payrollPeriods.endDate,
      periodStatus: payrollPeriods.status,
    })
    .from(payrollEntries)
    .innerJoin(payrollPeriods, eq(payrollEntries.payrollPeriodId, payrollPeriods.id))
    .where(
      and(
        eq(payrollEntries.id, entryId),
        eq(payrollEntries.employeeId, employeeId),
        or(eq(payrollPeriods.status, "approved"), eq(payrollPeriods.status, "paid")),
      ),
    );

  if (!row) return null;

  const deductions = await db
    .select()
    .from(payrollEntryDeductions)
    .where(eq(payrollEntryDeductions.payrollEntryId, entryId));

  return { ...row, deductions };
}
