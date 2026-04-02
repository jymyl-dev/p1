"use client";

import { useActionState, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createAttendance, detectDayTypeForDate } from "../actions";
import { DAY_TYPES } from "@/lib/db/schema";
import type { CreateAttendanceInput } from "@/lib/validations/attendance";

interface IndividualAttendanceFormProps {
  employees: { id: string; name: string }[];
  defaultDate: string;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

const DAY_TYPE_LABELS: Record<string, string> = {
  regular: "Regular",
  rest_day: "Rest Day",
  special_holiday: "Special Holiday",
  special_holiday_rest_day: "Special Holiday + Rest Day",
  regular_holiday: "Regular Holiday",
  regular_holiday_rest_day: "Regular Holiday + Rest Day",
  double_holiday: "Double Holiday",
  double_holiday_rest_day: "Double Holiday + Rest Day",
};

export function IndividualAttendanceForm({
  employees,
  defaultDate,
}: IndividualAttendanceFormProps): React.JSX.Element {
  const [detectedDayType, setDetectedDayType] = useState<string>("regular");
  const [currentDate, setCurrentDate] = useState(defaultDate);

  useEffect(() => {
    detectDayTypeForDate(currentDate).then(setDetectedDayType);
  }, [currentDate]);

  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const data: CreateAttendanceInput = {
      employeeId: formData.get("employeeId") as string,
      date: formData.get("date") as string,
      dayType: formData.get("dayType") as CreateAttendanceInput["dayType"],
      hoursWorked: formData.get("hoursWorked") as string,
      overtimeHours: formData.get("overtimeHours") as string,
      nightDiffHours: formData.get("nightDiffHours") as string,
      isAbsent: formData.get("isAbsent") === "on",
      absenceWithPay: formData.get("absenceWithPay") === "on",
      remarks: (formData.get("remarks") as string) || undefined,
    };

    return createAttendance(data);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Attendance Record</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state.success && <p className="text-sm text-green-600">Attendance recorded.</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employee</Label>
              <select
                id="employeeId"
                name="employeeId"
                required
                className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
              >
                <option value="">Select employee...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                name="date"
                type="date"
                required
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dayType">
              Day Type{" "}
              <span className="text-muted-foreground text-xs">
                (auto-detected: {DAY_TYPE_LABELS[detectedDayType] ?? detectedDayType})
              </span>
            </Label>
            <select
              id="dayType"
              name="dayType"
              required
              defaultValue={detectedDayType}
              key={detectedDayType}
              className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
            >
              {DAY_TYPES.map((dt) => (
                <option key={dt} value={dt}>
                  {DAY_TYPE_LABELS[dt] ?? dt}
                </option>
              ))}
            </select>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="hoursWorked">Hours Worked</Label>
              <Input
                id="hoursWorked"
                name="hoursWorked"
                type="number"
                step="0.01"
                min="0"
                max="24"
                defaultValue="8"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="overtimeHours">Overtime Hours</Label>
              <Input
                id="overtimeHours"
                name="overtimeHours"
                type="number"
                step="0.01"
                min="0"
                max="24"
                defaultValue="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nightDiffHours">Night Diff Hours</Label>
              <Input
                id="nightDiffHours"
                name="nightDiffHours"
                type="number"
                step="0.01"
                min="0"
                max="24"
                defaultValue="0"
                required
              />
            </div>
          </div>

          <Separator />

          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <input id="isAbsent" name="isAbsent" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="isAbsent">Absent</Label>
            </div>
            <div className="flex items-center gap-2">
              <input id="absenceWithPay" name="absenceWithPay" type="checkbox" className="h-4 w-4" />
              <Label htmlFor="absenceWithPay">Absence with Pay</Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks</Label>
            <Input id="remarks" name="remarks" placeholder="Optional notes..." />
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Attendance"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
