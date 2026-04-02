"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

interface LoginResult {
  success: boolean;
  error?: string;
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Get user role to redirect to correct dashboard
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const role = user?.app_metadata?.user_role as string | undefined;

  if (role === "super_admin") redirect("/super-admin/dashboard");
  if (role === "admin") redirect("/admin/dashboard");
  if (role === "employee") redirect("/employee/dashboard");

  redirect("/");
}
