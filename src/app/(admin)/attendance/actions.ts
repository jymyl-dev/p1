"use server";

import { revalidatePath } from "next/cache";
import { eq, and, or, isNull, between } from "drizzle-orm";
import { db } from "@/lib/db";
import { attendanceRecords, employees, holidays } from "@/lib/db/schema";
import {
  createAttendanceSchema,
  bulkCreateAttendanceSchema,
} from "@/lib/validations/attendance";
import type { CreateAttendanceInput, BulkCreateAttendanceInput } from "@/lib/validations/attendance";
import { requireRole } from "@/lib/supabase/role";
import { detectDayType } from "@/lib/payroll/day-type-detector";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createAttendance(input: CreateAttendanceInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = createAttendanceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    await db.insert(attendanceRecords).values({
      accountId: user.accountId!,
      employeeId: parsed.data.employeeId,
      date: parsed.data.date,
      dayType: parsed.data.dayType,
      hoursWorked: parsed.data.hoursWorked,
      overtimeHours: parsed.data.overtimeHours,
      nightDiffHours: parsed.data.nightDiffHours,
      isAbsent: parsed.data.isAbsent,
      absenceWithPay: parsed.data.absenceWithPay,
      remarks: parsed.data.remarks ?? null,
    });

    revalidatePath("/admin/attendance");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create attendance record. It may already exist for this date." };
  }
}

export async function bulkCreateAttendance(input: BulkCreateAttendanceInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = bulkCreateAttendanceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    const values = parsed.data.entries.map((entry) => ({
      accountId: user.accountId!,
      employeeId: entry.employeeId,
      date: parsed.data.date,
      dayType: entry.dayType,
      hoursWorked: entry.hoursWorked,
      overtimeHours: entry.overtimeHours,
      nightDiffHours: entry.nightDiffHours,
      isAbsent: entry.isAbsent,
      absenceWithPay: entry.absenceWithPay,
      remarks: entry.remarks ?? null,
    }));

    await db.insert(attendanceRecords).values(values);

    revalidatePath("/admin/attendance");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create attendance records. Some may already exist for this date." };
  }
}

export async function getAttendanceByDate(
  date: string,
): Promise<
  {
    attendance: typeof attendanceRecords.$inferSelect;
    employeeName: string;
  }[]
> {
  const user = await requireRole("admin");

  const rows = await db
    .select({
      attendance: attendanceRecords,
      firstName: employees.firstName,
      lastName: employees.lastName,
      middleName: employees.middleName,
    })
    .from(attendanceRecords)
    .innerJoin(employees, eq(attendanceRecords.employeeId, employees.id))
    .where(
      and(
        eq(attendanceRecords.accountId, user.accountId!),
        eq(attendanceRecords.date, date),
      ),
    )
    .orderBy(employees.lastName, employees.firstName);

  return rows.map((row) => ({
    attendance: row.attendance,
    employeeName: `${row.lastName}, ${row.firstName} ${row.middleName ?? ""}`.trim(),
  }));
}

export async function getActiveEmployees(): Promise<
  { id: string; name: string }[]
> {
  const user = await requireRole("admin");

  const rows = await db
    .select({
      id: employees.id,
      firstName: employees.firstName,
      lastName: employees.lastName,
      middleName: employees.middleName,
    })
    .from(employees)
    .where(
      and(
        eq(employees.accountId, user.accountId!),
        eq(employees.status, "active"),
      ),
    )
    .orderBy(employees.lastName, employees.firstName);

  return rows.map((row) => ({
    id: row.id,
    name: `${row.lastName}, ${row.firstName} ${row.middleName ?? ""}`.trim(),
  }));
}

export async function detectDayTypeForDate(date: string): Promise<string> {
  const user = await requireRole("admin");

  const year = parseInt(date.substring(0, 4), 10);
  const holidayRows = await db
    .select({ date: holidays.date, type: holidays.type })
    .from(holidays)
    .where(
      and(
        or(eq(holidays.accountId, user.accountId!), isNull(holidays.accountId)),
        eq(holidays.year, year),
      ),
    );

  return detectDayType(date, holidayRows);
}
