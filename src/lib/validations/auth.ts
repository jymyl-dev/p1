import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared constants
// ---------------------------------------------------------------------------

export const USER_ROLES = ["super_admin", "admin", "employee"] as const;

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72; // bcrypt limit

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)
  .max(PASSWORD_MAX, `Password must be at most ${PASSWORD_MAX} characters`);

// ---------------------------------------------------------------------------
// Direct Account Creation
// Super admin creates a company + initial admin user in one step.
// The trigger on auth.users will sync role/account_id into public.profiles.
// ---------------------------------------------------------------------------

export const directAccountCreationSchema = z.object({
  /** Company details */
  companyName: z.string().min(1, "Company name is required").max(255),
  tinNumber: z.string().min(1, "TIN number is required").max(20),
  address: z.string().max(500).optional(),

  /** Initial admin user */
  adminEmail: z.string().email("Invalid email address"),
  adminPassword: passwordSchema,
  adminFullName: z.string().min(1, "Full name is required").max(255),
  adminRole: z.enum(USER_ROLES).optional().default("admin"),
});

export type DirectAccountCreationInput = z.input<typeof directAccountCreationSchema>;

// ---------------------------------------------------------------------------
// Force Password Change
// Presented when profiles.requires_password_update = true after first login.
// ---------------------------------------------------------------------------

export const forcePasswordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must differ from current password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ForcePasswordChangeInput = z.infer<typeof forcePasswordChangeSchema>;
