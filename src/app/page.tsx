import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage(): Promise<never> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const role = (user.app_metadata?.user_role as string | undefined) ?? "";

  if (role === "super_admin") redirect("/super-admin/dashboard");
  if (role === "admin") redirect("/admin/dashboard");
  if (role === "employee") redirect("/employee/dashboard");

  redirect("/login");
}
