import { z } from "zod";

export const PAYROLL_FREQUENCIES = ["monthly", "semi_monthly"] as const;

export const updateAccountSettingsSchema = z.object({
  workingDaysPerMonth: z.number().int().min(1).max(31),
  standardHoursPerDay: z.number().int().min(1).max(24),
  nightDiffStart: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM format"),
  nightDiffEnd: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM format"),
  nightDiffRate: z
    .string()
    .regex(/^\d+(\.\d{1,4})?$/, "Invalid rate")
    .refine((v) => parseFloat(v) >= 0 && parseFloat(v) <= 1, "Rate must be between 0 and 1"),
  payrollFrequency: z.enum(PAYROLL_FREQUENCIES),
});

export type UpdateAccountSettingsInput = z.infer<typeof updateAccountSettingsSchema>;
