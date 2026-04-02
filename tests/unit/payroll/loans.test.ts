import { describe, it, expect } from "vitest";
import { computeLoanDeductions } from "@/lib/payroll/deductions/loans";
import type { ActiveLoan } from "@/lib/payroll/types";

describe("computeLoanDeductions", () => {
  it("deducts monthly amortization when balance is sufficient", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 5000 },
    ];
    const result = computeLoanDeductions(loans, 1);
    expect(result).toHaveLength(1);
    expect(result[0]!.amountDeducted).toBe(1000);
  });

  it("deducts only remaining balance when less than amortization", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 300 },
    ];
    const result = computeLoanDeductions(loans, 1);
    expect(result[0]!.amountDeducted).toBe(300);
  });

  it("skips loans with zero balance", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 0 },
    ];
    const result = computeLoanDeductions(loans, 1);
    expect(result).toHaveLength(0);
  });

  it("handles multiple loans", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 5000 },
      { id: "l2", loanType: "pagibig_mp_loan", monthlyAmortization: 500, remainingBalance: 2000 },
    ];
    const result = computeLoanDeductions(loans, 1);
    expect(result).toHaveLength(2);
    expect(result[0]!.amountDeducted).toBe(1000);
    expect(result[1]!.amountDeducted).toBe(500);
  });

  it("splits amortization for semi-monthly", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 5000 },
    ];
    const result = computeLoanDeductions(loans, 2);
    expect(result[0]!.amountDeducted).toBe(500);
  });

  it("caps semi-monthly deduction at remaining balance", () => {
    const loans: ActiveLoan[] = [
      { id: "l1", loanType: "sss_salary_loan", monthlyAmortization: 1000, remainingBalance: 200 },
    ];
    const result = computeLoanDeductions(loans, 2);
    // 1000/2 = 500, but balance is 200
    expect(result[0]!.amountDeducted).toBe(200);
  });
});
