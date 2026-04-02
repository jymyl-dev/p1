"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { employees } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";
import { createClient } from "@/lib/supabase/server";

export async function getMyProfile(): Promise<typeof employees.$inferSelect | null> {
  await requireRole("employee");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Get employee_id from users table
  const { data: userData } = await supabase
    .from("users")
    .select("employee_id")
    .eq("id", user.id)
    .single();

  if (!userData?.employee_id) return null;

  const [employee] = await db
    .select()
    .from(employees)
    .where(eq(employees.id, userData.employee_id));

  return employee ?? null;
}
