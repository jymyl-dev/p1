"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateSettings } from "./actions";
import type { accountSettings } from "@/lib/db/schema";
import type { UpdateAccountSettingsInput } from "@/lib/validations/account-settings";

interface SettingsFormProps {
  settings: typeof accountSettings.$inferSelect;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function SettingsForm({ settings }: SettingsFormProps): React.JSX.Element {
  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const data: UpdateAccountSettingsInput = {
      workingDaysPerMonth: parseInt(formData.get("workingDaysPerMonth") as string, 10),
      standardHoursPerDay: parseInt(formData.get("standardHoursPerDay") as string, 10),
      nightDiffStart: formData.get("nightDiffStart") as string,
      nightDiffEnd: formData.get("nightDiffEnd") as string,
      nightDiffRate: formData.get("nightDiffRate") as string,
      payrollFrequency: formData.get("payrollFrequency") as "monthly" | "semi_monthly",
    };
    return updateSettings(data);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">Settings saved.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="workingDaysPerMonth">Working Days/Month</Label>
          <Input
            id="workingDaysPerMonth"
            name="workingDaysPerMonth"
            type="number"
            min={1}
            max={31}
            defaultValue={settings.workingDaysPerMonth}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="standardHoursPerDay">Hours/Day</Label>
          <Input
            id="standardHoursPerDay"
            name="standardHoursPerDay"
            type="number"
            min={1}
            max={24}
            defaultValue={settings.standardHoursPerDay}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nightDiffStart">Night Diff Start</Label>
          <Input
            id="nightDiffStart"
            name="nightDiffStart"
            type="time"
            defaultValue={settings.nightDiffStart}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nightDiffEnd">Night Diff End</Label>
          <Input
            id="nightDiffEnd"
            name="nightDiffEnd"
            type="time"
            defaultValue={settings.nightDiffEnd}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nightDiffRate">Night Diff Rate</Label>
          <Input
            id="nightDiffRate"
            name="nightDiffRate"
            type="number"
            step="0.0001"
            min="0"
            max="1"
            defaultValue={settings.nightDiffRate}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="payrollFrequency">Payroll Frequency</Label>
          <select
            id="payrollFrequency"
            name="payrollFrequency"
            defaultValue={settings.payrollFrequency}
            className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
          >
            <option value="monthly">Monthly</option>
            <option value="semi_monthly">Semi-Monthly</option>
          </select>
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  );
}
