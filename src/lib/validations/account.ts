import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";
import { accounts } from "@/lib/db/schema";

export const insertAccountSchema = createInsertSchema(accounts, {
  name: z.string().min(1, "Company name is required").max(255),
  tinNumber: z.string().min(1, "TIN number is required").max(20),
  address: z.string().max(500).optional(),
});

export const createAccountSchema = insertAccountSchema.pick({
  name: true,
  tinNumber: true,
  address: true,
});

export const updateAccountSchema = createAccountSchema.partial().extend({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
