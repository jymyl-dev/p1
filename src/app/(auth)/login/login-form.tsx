"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { login } from "./actions";

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function LoginForm(): React.JSX.Element {
  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    return login(email, password);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@example.com" className="h-12" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" required placeholder="Your password" className="h-12" />
      </div>

      <Button type="submit" disabled={isPending} className="w-full h-15 text-base">
        {isPending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}
