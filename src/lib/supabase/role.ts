import { redirect } from "next/navigation";
import { createClient } from "./server";

type UserRole = "super_admin" | "admin" | "employee";

interface AuthenticatedUser {
  id: string;
  role: UserRole;
  accountId: string | null;
  email: string;
}

export async function requireRole(requiredRole: UserRole): Promise<AuthenticatedUser> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const role = (user.app_metadata?.user_role as UserRole | undefined) ?? null;
  const accountId = (user.app_metadata?.account_id as string | undefined) ?? null;

  if (role !== requiredRole) {
    if (role === "super_admin") redirect("/super-admin/dashboard");
    if (role === "admin") redirect("/admin/dashboard");
    if (role === "employee") redirect("/employee/dashboard");
    redirect("/login");
  }

  return {
    id: user.id,
    role,
    accountId,
    email: user.email ?? "",
  };
}
