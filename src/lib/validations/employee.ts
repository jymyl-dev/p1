import { z } from "zod";

export const EMPLOYMENT_TYPES = ["regular", "contractual", "probationary"] as const;
export const PAY_TYPES = ["daily", "monthly"] as const;
export const EMPLOYEE_STATUSES = ["active", "resigned", "terminated", "on_leave"] as const;

export const createEmployeeSchema = z
  .object({
    firstName: z.string().min(1, "First name is required").max(100),
    middleName: z.string().max(100).optional(),
    lastName: z.string().min(1, "Last name is required").max(100),
    tinNumber: z.string().max(20).optional(),
    sssNumber: z.string().max(20).optional(),
    philhealthNumber: z.string().max(20).optional(),
    pagibigNumber: z.string().max(20).optional(),
    address: z.string().max(500).optional(),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    employmentStart: z.string().date("Invalid date format"),
    employmentEnd: z.string().date("Invalid date format").optional(),
    payType: z.enum(PAY_TYPES),
    dailyRate: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .optional(),
    monthlyRate: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .optional(),
    allowance: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .default("0"),
    fringeBenefits: z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .default("0"),
  })
  .refine(
    (data) => {
      if (data.payType === "daily") return data.dailyRate !== undefined && data.dailyRate !== "";
      return data.monthlyRate !== undefined && data.monthlyRate !== "";
    },
    {
      message: "Daily rate is required for daily pay type, monthly rate for monthly pay type",
      path: ["dailyRate"],
    },
  );

export const updateEmployeeSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string().min(1).max(100).optional(),
  middleName: z.string().max(100).nullable().optional(),
  lastName: z.string().min(1).max(100).optional(),
  tinNumber: z.string().max(20).nullable().optional(),
  sssNumber: z.string().max(20).nullable().optional(),
  philhealthNumber: z.string().max(20).nullable().optional(),
  pagibigNumber: z.string().max(20).nullable().optional(),
  address: z.string().max(500).nullable().optional(),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
  employmentStart: z.string().date().optional(),
  employmentEnd: z.string().date().nullable().optional(),
  payType: z.enum(PAY_TYPES).optional(),
  dailyRate: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .nullable()
    .optional(),
  monthlyRate: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .nullable()
    .optional(),
  allowance: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  fringeBenefits: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .optional(),
  status: z.enum(EMPLOYEE_STATUSES).optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
