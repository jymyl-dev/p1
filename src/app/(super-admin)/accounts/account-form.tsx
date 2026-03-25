"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAccount, updateAccount } from "./actions";
import type { accounts } from "@/lib/db/schema";

interface AccountFormProps {
  account?: typeof accounts.$inferSelect;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function AccountForm({ account }: AccountFormProps): React.JSX.Element {
  const isEditing = !!account;

  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const data = {
      name: formData.get("name") as string,
      tinNumber: formData.get("tinNumber") as string,
      address: (formData.get("address") as string) || undefined,
    };

    if (isEditing) {
      return updateAccount({ id: account.id, ...data });
    }
    return createAccount(data);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Account" : "Create Account"}</CardTitle>
      </CardHeader>
      <CardContent>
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

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEditing ? "Update Account" : "Create Account"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
