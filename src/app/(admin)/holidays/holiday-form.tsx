"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createHoliday } from "./actions";

interface HolidayFormProps {
  year: number;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function HolidayForm({ year }: HolidayFormProps): React.JSX.Element {
  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    return createHoliday({
      name: formData.get("name") as string,
      date: formData.get("date") as string,
      type: formData.get("type") as "regular" | "special_non_working" | "double",
    });
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Holiday</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state.success && <p className="text-sm text-green-600">Holiday added.</p>}

          <div className="space-y-2">
            <Label htmlFor="name">Holiday Name</Label>
            <Input id="name" name="name" required placeholder="e.g. Company Anniversary" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              name="date"
              type="date"
              required
              defaultValue={`${year}-01-01`}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              name="type"
              required
              defaultValue="regular"
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
            >
              <option value="regular">Regular Holiday</option>
              <option value="special_non_working">Special Non-Working</option>
              <option value="double">Double Holiday</option>
            </select>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Adding..." : "Add Holiday"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
