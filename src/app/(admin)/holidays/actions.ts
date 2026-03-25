"use server";

import { revalidatePath } from "next/cache";
import { eq, and, or, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { holidays } from "@/lib/db/schema";
import { createHolidaySchema, deleteHolidaySchema } from "@/lib/validations/holiday";
import type { CreateHolidayInput } from "@/lib/validations/holiday";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createHoliday(input: CreateHolidayInput): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = createHolidaySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  try {
    const year = parseInt(parsed.data.date.substring(0, 4), 10);

    await db.insert(holidays).values({
      accountId: user.accountId!,
      name: parsed.data.name,
      date: parsed.data.date,
      type: parsed.data.type,
      year,
    });

    revalidatePath("/admin/holidays");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to create holiday" };
  }
}

export async function deleteHoliday(id: string): Promise<ActionResult> {
  const user = await requireRole("admin");

  const parsed = deleteHolidaySchema.safeParse({ id });
  if (!parsed.success) {
    return { success: false, error: "Invalid holiday ID" };
  }

  try {
    await db
      .delete(holidays)
      .where(and(eq(holidays.id, id), eq(holidays.accountId, user.accountId!)));

    revalidatePath("/admin/holidays");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete holiday" };
  }
}

export async function getHolidays(
  year?: number,
): Promise<(typeof holidays.$inferSelect)[]> {
  const user = await requireRole("admin");

  const targetYear = year ?? new Date().getFullYear();

  return db
    .select()
    .from(holidays)
    .where(
      and(
        or(eq(holidays.accountId, user.accountId!), isNull(holidays.accountId)),
        eq(holidays.year, targetYear),
      ),
    )
    .orderBy(holidays.date);
}
