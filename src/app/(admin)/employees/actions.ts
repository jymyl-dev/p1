"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and, ilike, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { employees } from "@/lib/db/schema";
import { createEmployeeSchema, updateEmployeeSchema } from "@/lib/validations/employee";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "@/lib/validations/employee";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createEmployee(input: CreateEmployeeInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = createEmployeeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    const [employee] = await db
      .insert(employees)
      .values({
        accountId: user.accountId!,
        firstName: parsed.data.firstName,
        middleName: parsed.data.middleName ?? null,
        lastName: parsed.data.lastName,
        tinNumber: parsed.data.tinNumber ?? null,
        sssNumber: parsed.data.sssNumber ?? null,
        philhealthNumber: parsed.data.philhealthNumber ?? null,
        pagibigNumber: parsed.data.pagibigNumber ?? null,
        address: parsed.data.address ?? null,
        employmentType: parsed.data.employmentType,
        employmentStart: parsed.data.employmentStart,
        employmentEnd: parsed.data.employmentEnd ?? null,
        payType: parsed.data.payType,
        dailyRate: parsed.data.dailyRate ?? null,
        monthlyRate: parsed.data.monthlyRate ?? null,
        allowance: parsed.data.allowance,
        fringeBenefits: parsed.data.fringeBenefits,
      })
      .returning();

    if (!employee) {
      return { success: false, error: "Failed to create employee" };
    }

    revalidatePath("/admin/employees");
    redirect(`/admin/employees/${employee.id}`);
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { success: false, error: "Failed to create employee" };
  }
}

export async function updateEmployee(input: UpdateEmployeeInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = updateEmployeeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { id, ...data } = parsed.data;

  try {
    await db
      .update(employees)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(employees.id, id), eq(employees.accountId, user.accountId!)));

    revalidatePath("/admin/employees");
    revalidatePath(`/admin/employees/${id}`);
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update employee" };
  }
}

export async function getEmployees(
  search?: string,
  status?: string,
): Promise<(typeof employees.$inferSelect)[]> {
  const user = await requireRole("admin");

  const conditions = [eq(employees.accountId, user.accountId!)];

  if (status && status !== "all") {
    conditions.push(
      eq(
        employees.status,
        status as "active" | "resigned" | "terminated" | "on_leave",
      ),
    );
  }

  if (search) {
    conditions.push(
      or(
        ilike(employees.firstName, `%${search}%`),
        ilike(employees.lastName, `%${search}%`),
      )!,
    );
  }

  return db
    .select()
    .from(employees)
    .where(and(...conditions))
    .orderBy(employees.lastName, employees.firstName);
}

export async function getEmployeeById(
  id: string,
): Promise<typeof employees.$inferSelect | undefined> {
  const user = await requireRole("admin");

  const [employee] = await db
    .select()
    .from(employees)
    .where(and(eq(employees.id, id), eq(employees.accountId, user.accountId!)));

  return employee;
}
