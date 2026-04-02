"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createUser } from "./actions";
import type { CreateUserInput } from "@/lib/validations/user";

interface UserFormProps {
  accounts: { id: string; name: string }[];
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function UserForm({ accounts }: UserFormProps): React.JSX.Element {
  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const role = formData.get("role") as CreateUserInput["role"];
    const accountId = formData.get("accountId") as string;

    const data: CreateUserInput = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      fullName: formData.get("fullName") as string,
      role,
      accountId: accountId || null,
    };

    return createUser(data);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Create User</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}

          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" name="fullName" required placeholder="John Doe" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required placeholder="user@example.com" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Minimum 8 characters"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              name="role"
              required
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountId">Account (required for Admin/Employee)</Label>
            <select
              id="accountId"
              name="accountId"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
            >
              <option value="">— None (Super Admin) —</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Creating..." : "Create User"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
