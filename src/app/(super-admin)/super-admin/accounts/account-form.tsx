"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { updateAccount } from "./actions";
import { directAccountCreation } from "@/app/actions/accounts";
import type { accounts } from "@/lib/db/schema";

interface AccountFormProps {
  account?: typeof accounts.$inferSelect;
  onSuccess?: () => void;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function AccountForm({ account, onSuccess }: AccountFormProps): React.JSX.Element {
  const isEditing = !!account;

  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    if (isEditing) {
      return updateAccount({
        id: account.id,
        name: formData.get("name") as string,
        tinNumber: formData.get("tinNumber") as string,
        address: (formData.get("address") as string) || undefined,
      });
    }

    return directAccountCreation({
      companyName: formData.get("name") as string,
      tinNumber: formData.get("tinNumber") as string,
      address: (formData.get("address") as string) || undefined,
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string,
      adminFullName: formData.get("adminFullName") as string,
    });
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Company Name</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={account?.name ?? ""}
          placeholder="e.g. BARO ENTERPRISES"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tinNumber">TIN Number</Label>
        <Input
          id="tinNumber"
          name="tinNumber"
          required
          defaultValue={account?.tinNumber ?? ""}
          placeholder="000-000-000-000"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          defaultValue={account?.address ?? ""}
          placeholder="Company address"
        />
      </div>

      {!isEditing && (
        <>
          <Separator />
          <p className="text-sm font-medium text-muted-foreground">Initial Admin User</p>

          <div className="space-y-2">
            <Label htmlFor="adminFullName">Admin Full Name</Label>
            <Input
              id="adminFullName"
              name="adminFullName"
              required
              placeholder="Juan Dela Cruz"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="adminEmail">Admin Email</Label>
            <Input
              id="adminEmail"
              name="adminEmail"
              type="email"
              required
              placeholder="admin@company.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="adminPassword">Temporary Password</Label>
            <PasswordInput
              id="adminPassword"
              name="adminPassword"
              required
              minLength={8}
              placeholder="Min. 8 characters"
            />
          </div>
        </>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : isEditing ? "Update Account" : "Create Account"}
      </Button>
    </form>
  );
}
