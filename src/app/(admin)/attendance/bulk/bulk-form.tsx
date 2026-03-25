"use client";

import { useActionState, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { bulkCreateAttendance, detectDayTypeForDate } from "../actions";
import { DAY_TYPES } from "@/lib/db/schema";
import type { BulkCreateAttendanceInput } from "@/lib/validations/attendance";

interface BulkAttendanceFormProps {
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
  special_holiday_rest_day: "Special Holiday + RD",
  regular_holiday: "Regular Holiday",
  regular_holiday_rest_day: "Regular Holiday + RD",
  double_holiday: "Double Holiday",
  double_holiday_rest_day: "Double Holiday + RD",
};

export function BulkAttendanceForm({
  employees,
  defaultDate,
}: BulkAttendanceFormProps): React.JSX.Element {
  const [detectedDayType, setDetectedDayType] = useState<string>("regular");
  const [currentDate, setCurrentDate] = useState(defaultDate);

  useEffect(() => {
    detectDayTypeForDate(currentDate).then(setDetectedDayType);
  }, [currentDate]);

  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    const entries: BulkCreateAttendanceInput["entries"] = employees.map((emp) => ({
      employeeId: emp.id,
      dayType: (formData.get(`dayType_${emp.id}`) as string) as BulkCreateAttendanceInput["entries"][number]["dayType"],
      hoursWorked: (formData.get(`hoursWorked_${emp.id}`) as string) || "0",
      overtimeHours: (formData.get(`overtimeHours_${emp.id}`) as string) || "0",
      nightDiffHours: (formData.get(`nightDiffHours_${emp.id}`) as string) || "0",
      isAbsent: formData.get(`isAbsent_${emp.id}`) === "on",
      absenceWithPay: formData.get(`absenceWithPay_${emp.id}`) === "on",
      remarks: (formData.get(`remarks_${emp.id}`) as string) || undefined,
    }));

    return bulkCreateAttendance({
      date: formData.get("date") as string,
      entries,
    });
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Bulk Entry — {employees.length} employees
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state.success && <p className="text-sm text-green-600">Attendance recorded for all employees.</p>}

          <div className="flex items-end gap-4">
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
            <p className="text-muted-foreground pb-2 text-sm">
              Auto-detected: <strong>{DAY_TYPE_LABELS[detectedDayType] ?? detectedDayType}</strong>
            </p>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Day Type</TableHead>
                  <TableHead className="w-20">Hours</TableHead>
                  <TableHead className="w-20">OT</TableHead>
                  <TableHead className="w-20">ND</TableHead>
                  <TableHead className="w-16">Absent</TableHead>
                  <TableHead className="w-16">w/ Pay</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium text-sm">{emp.name}</TableCell>
                    <TableCell>
                      <select
                        name={`dayType_${emp.id}`}
                        defaultValue={detectedDayType}
                        key={detectedDayType}
                        className="border-input bg-background h-8 rounded border px-2 text-xs"
                      >
                        {DAY_TYPES.map((dt) => (
                          <option key={dt} value={dt}>
                            {DAY_TYPE_LABELS[dt] ?? dt}
                          </option>
                        ))}
                      </select>
                    </TableCell>
                    <TableCell>
                      <Input
                        name={`hoursWorked_${emp.id}`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="24"
                        defaultValue="8"
                        className="h-8 w-16 text-xs"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        name={`overtimeHours_${emp.id}`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="24"
                        defaultValue="0"
                        className="h-8 w-16 text-xs"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        name={`nightDiffHours_${emp.id}`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="24"
                        defaultValue="0"
                        className="h-8 w-16 text-xs"
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        name={`isAbsent_${emp.id}`}
                        type="checkbox"
                        className="h-4 w-4"
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        name={`absenceWithPay_${emp.id}`}
                        type="checkbox"
                        className="h-4 w-4"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        name={`remarks_${emp.id}`}
                        placeholder="..."
                        className="h-8 w-24 text-xs"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save All Attendance"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
