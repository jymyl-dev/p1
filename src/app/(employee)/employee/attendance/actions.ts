"use server";

import { eq, and, gte, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { attendanceRecords } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";
import { createClient } from "@/lib/supabase/server";

async function getEmployeeId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: userData } = await supabase
    .from("users")
    .select("employee_id")
    .eq("id", user.id)
    .single();

  return userData?.employee_id ?? null;
}

export async function getMyAttendance(
  month: string, // YYYY-MM
): Promise<(typeof attendanceRecords.$inferSelect)[]> {
  await requireRole("employee");

  const employeeId = await getEmployeeId();
  if (!employeeId) return [];

  const year = parseInt(month.substring(0, 4), 10);
  const monthNum = parseInt(month.substring(5, 7), 10);
  const lastDay = new Date(year, monthNum, 0).getDate();
  const startDate = `${month}-01`;
  const endDate = `${month}-${String(lastDay).padStart(2, "0")}`;

  return db
    .select()
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.employeeId, employeeId),
        gte(attendanceRecords.date, startDate),
        lte(attendanceRecords.date, endDate),
      ),
    )
    .orderBy(attendanceRecords.date);
}
