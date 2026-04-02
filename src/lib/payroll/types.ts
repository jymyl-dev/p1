import type { DayType } from "@/lib/db/schema";

/** Round to 2 decimal places (Philippine centavo precision) */
export function roundCentavo(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Account-level settings passed into computation functions */
export interface PayrollSettings {
  workingDaysPerMonth: number;
  standardHoursPerDay: number;
  nightDiffRate: number;
  payrollFrequency: "monthly" | "semi_monthly";
}

/** One day of attendance for one employee */
export interface AttendanceDay {
  date: string;
  dayType: DayType;
  hoursWorked: number;
  overtimeHours: number;
  nightDiffHours: number;
  isAbsent: boolean;
  absenceWithPay: boolean;
}

/** Multiplier config for a single day type */
export interface DayTypeMultiplier {
  dayType: DayType;
  regularMultiplier: number;
  overtimeMultiplier: number;
}

/** Employee data relevant to payroll computation */
export interface EmployeePayrollInput {
  employeeId: string;
  payType: "daily" | "monthly";
  dailyRate: number | null;
  monthlyRate: number | null;
  allowance: number;
  attendance: AttendanceDay[];
}

/** SSS bracket row */
export interface SssBracket {
  minSalary: number;
  maxSalary: number;
  employeeShare: number;
  employerShare: number;
}

/** PhilHealth bracket row */
export interface PhilhealthBracket {
  minSalary: number;
  maxSalary: number;
  premiumRate: number;
}

/** Pag-IBIG bracket row */
export interface PagibigBracket {
  minSalary: number;
  maxSalary: number;
  employeeRate: number;
  employerRate: number;
  employeeMax: number;
  employerMax: number;
}

/** Tax bracket row */
export interface TaxBracket {
  minIncome: number;
  maxIncome: number | null;
  baseTax: number;
  rate: number;
}

/** Active loan for deduction */
export interface ActiveLoan {
  id: string;
  loanType: string;
  monthlyAmortization: number;
  remainingBalance: number;
}

/** Result of gross pay computation */
export interface GrossPayResult {
  basicPay: number;
  holidayPay: number;
  overtimePay: number;
  nightDiffPay: number;
  allowance: number;
  grossPay: number;
  daysWorked: number;
  totalHoursWorked: number;
  totalOtHours: number;
}

/** Result of a contribution deduction (EE/ER split) */
export interface ContributionResult {
  employeeShare: number;
  employerShare: number;
}

/** Result of tax computation */
export interface TaxResult {
  withholdingTax: number;
}

/** A single loan deduction applied */
export interface LoanDeductionResult {
  loanId: string;
  loanType: string;
  amountDeducted: number;
}

/** Complete payroll output for one employee */
export interface PayrollEntryResult {
  employeeId: string;
  gross: GrossPayResult;
  sss: ContributionResult;
  philhealth: ContributionResult;
  pagibig: ContributionResult;
  tax: TaxResult;
  loanDeductions: LoanDeductionResult[];
  otherDeductions: number;
  totalDeductions: number;
  netPay: number;
}
