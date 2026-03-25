import { z } from "zod/v4";

export const createHolidaySchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  type: z.enum(["regular", "special_non_working", "double"]),
});

export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;

export const deleteHolidaySchema = z.object({
  id: z.uuid("Invalid holiday ID"),
});
