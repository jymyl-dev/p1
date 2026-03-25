import { z } from "zod/v4";
import { DAY_TYPES } from "@/lib/db/schema";

export const createAttendanceSchema = z.object({
  employeeId: z.uuid("Invalid employee ID"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  dayType: z.enum(DAY_TYPES),
  hoursWorked: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid hours format"),
  overtimeHours: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid hours format"),
  nightDiffHours: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid hours format"),
  isAbsent: z.boolean(),
  absenceWithPay: z.boolean(),
  remarks: z.string().max(500).optional(),
});

export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;

export const bulkCreateAttendanceSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  entries: z.array(createAttendanceSchema.omit({ date: true })).min(1, "At least one entry required"),
});

export type BulkCreateAttendanceInput = z.infer<typeof bulkCreateAttendanceSchema>;
