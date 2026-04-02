import { z } from "zod";

export const LOAN_TYPES = [
  "cash_advance",
  "sss_salary_loan",
  "sss_calamity_loan",
  "pagibig_calamity_loan",
  "pagibig_mp_loan",
  "pagibig_housing_loan",
  "company_loan",
  "other",
] as const;

export const createLoanSchema = z.object({
  employeeId: z.string().uuid("Invalid employee"),
  loanType: z.enum(LOAN_TYPES, { message: "Select a loan type" }),
  principalAmount: z.coerce.number().positive("Principal must be positive"),
  monthlyAmortization: z.coerce.number().positive("Amortization must be positive"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format").optional(),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;
