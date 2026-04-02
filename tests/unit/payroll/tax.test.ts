import { describe, it, expect } from "vitest";
import { computeWithholdingTax } from "@/lib/payroll/deductions/tax";
import type { TaxBracket } from "@/lib/payroll/types";

const BRACKETS: TaxBracket[] = [
  { minIncome: 0, maxIncome: 250000, baseTax: 0, rate: 0 },
  { minIncome: 250000.01, maxIncome: 400000, baseTax: 0, rate: 0.2 },
  { minIncome: 400000.01, maxIncome: 800000, baseTax: 22500, rate: 0.2 },
  { minIncome: 800000.01, maxIncome: 2000000, baseTax: 102500, rate: 0.25 },
  { minIncome: 2000000.01, maxIncome: 8000000, baseTax: 402500, rate: 0.3 },
  { minIncome: 8000000.01, maxIncome: null, baseTax: 2202500, rate: 0.35 },
];

const NO_DEDUCTIONS = { sssEe: 0, philhealthEe: 0, pagibigEe: 0 };

describe("computeWithholdingTax", () => {
  it("returns 0 for income in exempt bracket", () => {
    // grossPay 15000/mo → annualized 180000 (below 250k)
    const result = computeWithholdingTax(15000, NO_DEDUCTIONS, BRACKETS, 12);
    expect(result.withholdingTax).toBe(0);
  });

  it("computes tax in 20% bracket", () => {
    // grossPay 30000/mo → annualized 360000 (in 250001-400000 bracket)
    // annualTax = 0 + 0.2 * (360000 - 250000.01) = 21999.998
    // monthly = 21999.998 / 12 = 1833.33
    const result = computeWithholdingTax(30000, NO_DEDUCTIONS, BRACKETS, 12);
    expect(result.withholdingTax).toBe(1833.33);
  });

  it("subtracts mandatory deductions before annualizing", () => {
    // grossPay 30000, deductions SSS=765, PH=419.25, PG=200
    // taxable = 30000 - 1384.25 = 28615.75
    // annualized = 28615.75 * 12 = 343389
    // bracket: 250001-400000, tax = 0 + 0.2 * (343389 - 250000.01) = 18677.80
    // monthly = 18677.80 / 12 = 1556.48
    const result = computeWithholdingTax(
      30000,
      { sssEe: 765, philhealthEe: 419.25, pagibigEe: 200 },
      BRACKETS,
      12,
    );
    expect(result.withholdingTax).toBe(1556.48);
  });

  it("handles semi-monthly with 24 periods", () => {
    // grossPay 15000 per semi-monthly → annualized 15000 * 24 = 360000
    const result = computeWithholdingTax(15000, NO_DEDUCTIONS, BRACKETS, 24);
    // annualTax = 0 + 0.2 * (360000 - 250000.01) = 21999.998
    // per period = 21999.998 / 24 = 916.67
    expect(result.withholdingTax).toBe(916.67);
  });

  it("returns 0 when taxable income is negative", () => {
    const result = computeWithholdingTax(
      1000,
      { sssEe: 500, philhealthEe: 300, pagibigEe: 300 },
      BRACKETS,
      12,
    );
    expect(result.withholdingTax).toBe(0);
  });
});
