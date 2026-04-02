import { z } from "zod/v4";

export const createPayrollPeriodSchema = z
  .object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  })
  .refine((val) => val.startDate < val.endDate, {
    message: "Start date must be before end date",
    path: ["endDate"],
  });

export type CreatePayrollPeriodInput = z.infer<typeof createPayrollPeriodSchema>;
