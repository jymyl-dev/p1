"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, accounts } from "@/lib/db/schema";
import { createUserSchema, updateUserSchema } from "@/lib/validations/user";
import type { CreateUserInput, UpdateUserInput } from "@/lib/validations/user";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/supabase/role";

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function createUser(input: CreateUserInput): Promise<ActionResult> {
  await requireRole("super_admin");

  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { email, password, fullName, role, accountId, employeeId } = parsed.data;

  // Admin and employee roles require an account
  if ((role === "admin" || role === "employee") && !accountId) {
    return { success: false, error: "Account is required for admin and employee roles" };
  }

  try {
    const supabaseAdmin = createAdminClient();

    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: {
        user_role: role,
        account_id: accountId,
      },
    });

    if (authError || !authData.user) {
      return { success: false, error: authError?.message ?? "Failed to create auth user" };
    }

    // Insert into users table
    await db.insert(users).values({
      id: authData.user.id,
      email,
      fullName,
      role,
      accountId,
      employeeId: employeeId ?? null,
    });

    revalidatePath("/super-admin/users");
    redirect("/super-admin/users");
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return { success: false, error: "Failed to create user" };
  }
}

export async function updateUser(input: UpdateUserInput): Promise<ActionResult> {
  await requireRole("super_admin");

  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Validation failed" };
  }

  const { id, ...data } = parsed.data;

  try {
    await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id));

    revalidatePath("/super-admin/users");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to update user" };
  }
}

export async function getUsers(): Promise<(typeof users.$inferSelect)[]> {
  await requireRole("super_admin");
  return db.select().from(users).orderBy(users.fullName);
}

export async function getAccountsList(): Promise<{ id: string; name: string }[]> {
  await requireRole("super_admin");
  const result = await db
    .select({ id: accounts.id, name: accounts.name })
    .from(accounts)
    .where(eq(accounts.isActive, true))
    .orderBy(accounts.name);
  return result;
}
