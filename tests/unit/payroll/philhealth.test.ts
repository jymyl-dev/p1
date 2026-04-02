import { describe, it, expect } from "vitest";
import { computePhilhealth } from "@/lib/payroll/deductions/philhealth";
import type { PhilhealthBracket } from "@/lib/payroll/types";

const BRACKETS: PhilhealthBracket[] = [
  { minSalary: 0, maxSalary: 10000, premiumRate: 0.05 },
  { minSalary: 10000.01, maxSalary: 100000, premiumRate: 0.05 },
  { minSalary: 100000.01, maxSalary: 99999999.99, premiumRate: 0.05 },
];

describe("computePhilhealth", () => {
  it("uses floor salary for low earners", () => {
    const result = computePhilhealth(5000, BRACKETS);
    // Uses 10000 as base: 0.05 * 10000 = 500, split = 250 each
    expect(result.employeeShare).toBe(250);
    expect(result.employerShare).toBe(250);
  });

  it("uses actual salary in mid-range", () => {
    const result = computePhilhealth(20000, BRACKETS);
    // 0.05 * 20000 = 1000, split = 500 each
    expect(result.employeeShare).toBe(500);
    expect(result.employerShare).toBe(500);
  });

  it("caps at ceiling salary", () => {
    const result = computePhilhealth(150000, BRACKETS);
    // Uses 99999999.99 as max — but the bracket caps it
    // Actually, salary falls in last bracket: premiumRate * salary
    // But per PH rules, ceiling is 100000: 0.05 * 100000 = 5000, split = 2500
    // The implementation clamps to maxSalary of the bracket
    expect(result.employeeShare).toBe(2500);
    expect(result.employerShare).toBe(2500);
  });

  it("handles exact floor boundary", () => {
    const result = computePhilhealth(10000, BRACKETS);
    // Floor bracket: uses 10000
    expect(result.employeeShare).toBe(250);
    expect(result.employerShare).toBe(250);
  });
});
