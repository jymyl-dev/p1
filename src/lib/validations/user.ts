import { z } from "zod";

export const USER_ROLES = ["super_admin", "admin", "employee"] as const;

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(1, "Full name is required").max(255),
  role: z.enum(USER_ROLES),
  accountId: z.string().uuid("Invalid account").nullable(),
  employeeId: z.string().uuid("Invalid employee").nullable().optional(),
});

export const updateUserSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().min(1).max(255).optional(),
  role: z.enum(USER_ROLES).optional(),
  accountId: z.string().uuid().nullable().optional(),
  isActive: z.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
