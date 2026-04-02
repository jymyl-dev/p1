"use server";

import { eq, and, desc, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { payrollPeriods, payrollEntries, employees } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";

export async function getCompletedPeriods() {
  const user = await requireRole("admin");

  return db
    .select()
    .from(payrollPeriods)
    .where(
      and(
        eq(payrollPeriods.accountId, user.accountId!),
        or(eq(payrollPeriods.status, "approved"), eq(payrollPeriods.status, "paid")),
      ),
    )
    .orderBy(desc(payrollPeriods.startDate));
}

export async function getPayrollSummary(periodId: string) {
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

export type RemittanceRow = {
  employeeName: string;
  employeeShare: string;
  employerShare: string;
  total: string;
};

export async function getRemittanceReport(
  periodId: string,
  type: "sss" | "philhealth" | "pagibig",
) {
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

  return rows.map((row) => {
    let ee: string, er: string;
    if (type === "sss") {
      ee = row.entry.sssEe;
      er = row.entry.sssEr;
    } else if (type === "philhealth") {
      ee = row.entry.philhealthEe;
      er = row.entry.philhealthEr;
    } else {
      ee = row.entry.pagibigEe;
      er = row.entry.pagibigEr;
    }

    const eeNum = parseFloat(ee);
    const erNum = parseFloat(er);

    return {
      employeeName: `${row.employeeLastName}, ${row.employeeFirstName}`,
      employeeShare: ee,
      employerShare: er,
      total: (eeNum + erNum).toFixed(2),
    };
  });
}
