"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createEmployee, updateEmployee } from "./actions";
import type { employees } from "@/lib/db/schema";
import type { CreateEmployeeInput } from "@/lib/validations/employee";

interface EmployeeFormProps {
  employee?: typeof employees.$inferSelect;
}

interface FormState {
  success: boolean;
  error?: string;
}

const initialState: FormState = { success: false };

export function EmployeeForm({ employee }: EmployeeFormProps): React.JSX.Element {
  const isEditing = !!employee;

  async function handleSubmit(_prev: FormState, formData: FormData): Promise<FormState> {
    if (isEditing) {
      return updateEmployee({
        id: employee.id,
        firstName: formData.get("firstName") as string,
        middleName: (formData.get("middleName") as string) || null,
        lastName: formData.get("lastName") as string,
        tinNumber: (formData.get("tinNumber") as string) || null,
        sssNumber: (formData.get("sssNumber") as string) || null,
        philhealthNumber: (formData.get("philhealthNumber") as string) || null,
        pagibigNumber: (formData.get("pagibigNumber") as string) || null,
        address: (formData.get("address") as string) || null,
        employmentType: formData.get("employmentType") as "regular" | "contractual" | "probationary",
        employmentStart: formData.get("employmentStart") as string,
        employmentEnd: (formData.get("employmentEnd") as string) || null,
        payType: formData.get("payType") as "daily" | "monthly",
        dailyRate: (formData.get("dailyRate") as string) || null,
        monthlyRate: (formData.get("monthlyRate") as string) || null,
        allowance: (formData.get("allowance") as string) || "0",
        fringeBenefits: (formData.get("fringeBenefits") as string) || "0",
        status: formData.get("status") as "active" | "resigned" | "terminated" | "on_leave",
      });
    }

    const data: CreateEmployeeInput = {
      firstName: formData.get("firstName") as string,
      middleName: (formData.get("middleName") as string) || undefined,
      lastName: formData.get("lastName") as string,
      tinNumber: (formData.get("tinNumber") as string) || undefined,
      sssNumber: (formData.get("sssNumber") as string) || undefined,
      philhealthNumber: (formData.get("philhealthNumber") as string) || undefined,
      pagibigNumber: (formData.get("pagibigNumber") as string) || undefined,
      address: (formData.get("address") as string) || undefined,
      employmentType: formData.get("employmentType") as "regular" | "contractual" | "probationary",
      employmentStart: formData.get("employmentStart") as string,
      employmentEnd: (formData.get("employmentEnd") as string) || undefined,
      payType: formData.get("payType") as "daily" | "monthly",
      dailyRate: (formData.get("dailyRate") as string) || undefined,
      monthlyRate: (formData.get("monthlyRate") as string) || undefined,
      allowance: (formData.get("allowance") as string) || "0",
      fringeBenefits: (formData.get("fringeBenefits") as string) || "0",
    };

    return createEmployee(data);
  }

  const [state, formAction, isPending] = useActionState(handleSubmit, initialState);

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Employee" : "Add Employee"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}

          {/* Personal Info */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Personal Information</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" name="firstName" required defaultValue={employee?.firstName ?? ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="middleName">Middle Name</Label>
                <Input id="middleName" name="middleName" defaultValue={employee?.middleName ?? ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" name="lastName" required defaultValue={employee?.lastName ?? ""} />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" defaultValue={employee?.address ?? ""} />
            </div>
          </div>

          <Separator />

          {/* Government IDs */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Government IDs</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tinNumber">TIN Number</Label>
                <Input id="tinNumber" name="tinNumber" defaultValue={employee?.tinNumber ?? ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sssNumber">SSS Number</Label>
                <Input id="sssNumber" name="sssNumber" defaultValue={employee?.sssNumber ?? ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="philhealthNumber">PhilHealth Number</Label>
                <Input id="philhealthNumber" name="philhealthNumber" defaultValue={employee?.philhealthNumber ?? ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pagibigNumber">Pag-IBIG Number</Label>
                <Input id="pagibigNumber" name="pagibigNumber" defaultValue={employee?.pagibigNumber ?? ""} />
              </div>
            </div>
          </div>

          <Separator />

          {/* Employment Details */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Employment Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="employmentType">Employment Type</Label>
                <select
                  id="employmentType"
                  name="employmentType"
                  required
                  defaultValue={employee?.employmentType ?? "regular"}
                  className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
                >
                  <option value="regular">Regular</option>
                  <option value="contractual">Contractual</option>
                  <option value="probationary">Probationary</option>
                </select>
              </div>
              {isEditing && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    name="status"
                    defaultValue={employee?.status ?? "active"}
                    className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="resigned">Resigned</option>
                    <option value="terminated">Terminated</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="employmentStart">Start Date</Label>
                <Input
                  id="employmentStart"
                  name="employmentStart"
                  type="date"
                  required
                  defaultValue={employee?.employmentStart ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employmentEnd">End Date</Label>
                <Input
                  id="employmentEnd"
                  name="employmentEnd"
                  type="date"
                  defaultValue={employee?.employmentEnd ?? ""}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Compensation */}
          <div>
            <h3 className="mb-3 text-sm font-medium">Compensation</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payType">Pay Type</Label>
                <select
                  id="payType"
                  name="payType"
                  required
                  defaultValue={employee?.payType ?? "daily"}
                  className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
                >
                  <option value="daily">Daily</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailyRate">Daily Rate (₱)</Label>
                <Input
                  id="dailyRate"
                  name="dailyRate"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={employee?.dailyRate ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyRate">Monthly Rate (₱)</Label>
                <Input
                  id="monthlyRate"
                  name="monthlyRate"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={employee?.monthlyRate ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="allowance">Allowance (₱)</Label>
                <Input
                  id="allowance"
                  name="allowance"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={employee?.allowance ?? "0"}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fringeBenefits">Fringe Benefits (₱)</Label>
                <Input
                  id="fringeBenefits"
                  name="fringeBenefits"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={employee?.fringeBenefits ?? "0"}
                />
              </div>
            </div>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEditing ? "Update Employee" : "Add Employee"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
