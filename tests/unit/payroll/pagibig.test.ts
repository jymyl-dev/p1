import { describe, it, expect } from "vitest";
import { computePagibig } from "@/lib/payroll/deductions/pagibig";
import type { PagibigBracket } from "@/lib/payroll/types";

const BRACKETS: PagibigBracket[] = [
  { minSalary: 0, maxSalary: 1500, employeeRate: 0.01, employerRate: 0.02, employeeMax: 15, employerMax: 30 },
  { minSalary: 1500.01, maxSalary: 10000, employeeRate: 0.02, employerRate: 0.02, employeeMax: 200, employerMax: 200 },
  { minSalary: 10000.01, maxSalary: 99999999.99, employeeRate: 0.02, employerRate: 0.02, employeeMax: 200, employerMax: 200 },
];

describe("computePagibig", () => {
  it("computes for salary <= 1500", () => {
    const result = computePagibig(1000, BRACKETS);
    // 1000 * 0.01 = 10 (under max 15)
    expect(result.employeeShare).toBe(10);
    // 1000 * 0.02 = 20 (under max 30)
    expect(result.employerShare).toBe(20);
  });

  it("computes for salary 1500-10000", () => {
    const result = computePagibig(5000, BRACKETS);
    // 5000 * 0.02 = 100 (under max 200)
    expect(result.employeeShare).toBe(100);
    expect(result.employerShare).toBe(100);
  });

  it("caps at max for high salary", () => {
    const result = computePagibig(20000, BRACKETS);
    // 20000 * 0.02 = 400, capped at 200
    expect(result.employeeShare).toBe(200);
    expect(result.employerShare).toBe(200);
  });

  it("handles exact boundary at 1500", () => {
    const result = computePagibig(1500, BRACKETS);
    // 1500 * 0.01 = 15 (equals max)
    expect(result.employeeShare).toBe(15);
    // 1500 * 0.02 = 30 (equals max)
    expect(result.employerShare).toBe(30);
  });
});
