import type { ActiveLoan, LoanDeductionResult } from "../types";
import { roundCentavo } from "../types";

/**
 * Compute loan deductions for one employee.
 * For each active loan: deduct min(amortization, remainingBalance).
 * For semi-monthly payroll, the amortization is divided by periodsPerMonth.
 */
export function computeLoanDeductions(
  loans: ActiveLoan[],
  periodsPerMonth: number,
): LoanDeductionResult[] {
  const results: LoanDeductionResult[] = [];

  for (const loan of loans) {
    if (loan.remainingBalance <= 0) continue;

    const periodAmortization = loan.monthlyAmortization / periodsPerMonth;
    const amountDeducted = roundCentavo(
      Math.min(periodAmortization, loan.remainingBalance),
    );

    if (amountDeducted > 0) {
      results.push({
        loanId: loan.id,
        loanType: loan.loanType,
        amountDeducted,
      });
    }
  }

  return results;
}
