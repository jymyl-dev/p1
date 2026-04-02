"use server";

import { revalidatePath } from "next/cache";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { employeeLoans, employees } from "@/lib/db/schema";
import { createLoanSchema } from "@/lib/validations/loan";
import type { CreateLoanInput } from "@/lib/validations/loan";
import { requireRole } from "@/lib/supabase/role";
import { logAudit } from "@/lib/audit";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createLoan(input: CreateLoanInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = createLoanSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    const [loan] = await db.insert(employeeLoans).values({
      accountId: user.accountId!,
      employeeId: parsed.data.employeeId,
      loanType: parsed.data.loanType,
      principalAmount: parsed.data.principalAmount.toString(),
      monthlyAmortization: parsed.data.monthlyAmortization.toString(),
      remainingBalance: parsed.data.principalAmount.toString(),
      startDate: parsed.data.startDate ?? null,
    }).returning({ id: employeeLoans.id });

    await logAudit({
      accountId: user.accountId,
      userId: user.id,
      action: "loan_created",
      entityType: "employee_loan",
      entityId: loan?.id,
      metadata: { employeeId: parsed.data.employeeId, loanType: parsed.data.loanType },
    });

    revalidatePath("/admin/loans");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create loan" };
  }
}

export async function getLoans(status?: string) {
  const user = await requireRole("admin");

  const conditions = [eq(employeeLoans.accountId, user.accountId!)];

  if (status && status !== "all") {
    conditions.push(
      eq(employeeLoans.status, status as "active" | "paid" | "cancelled"),
    );
  }

  const rows = await db
    .select({
      loan: employeeLoans,
      employeeFirstName: employees.firstName,
      employeeLastName: employees.lastName,
    })
    .from(employeeLoans)
    .innerJoin(employees, eq(employeeLoans.employeeId, employees.id))
    .where(and(...conditions))
    .orderBy(desc(employeeLoans.createdAt));

  return rows;
}

export async function cancelLoan(loanId: string): Promise<ActionResult> {
  const user = await requireRole("admin");

  try {
    await db
      .update(employeeLoans)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(and(eq(employeeLoans.id, loanId), eq(employeeLoans.accountId, user.accountId!)));

    await logAudit({
      accountId: user.accountId,
      userId: user.id,
      action: "loan_cancelled",
      entityType: "employee_loan",
      entityId: loanId,
    });

    revalidatePath("/admin/loans");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to cancel loan" };
  }
}

export async function getActiveEmployees() {
  const user = await requireRole("admin");

  return db
    .select({ id: employees.id, firstName: employees.firstName, lastName: employees.lastName })
    .from(employees)
    .where(and(eq(employees.accountId, user.accountId!), eq(employees.status, "active")))
    .orderBy(employees.lastName, employees.firstName);
}
