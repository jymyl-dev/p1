import { describe, it, expect } from "vitest";
import { computeSss } from "@/lib/payroll/deductions/sss";
import type { SssBracket } from "@/lib/payroll/types";

const BRACKETS: SssBracket[] = [
  { minSalary: 0, maxSalary: 4249.99, employeeShare: 180, employerShare: 380 },
  { minSalary: 4250, maxSalary: 4749.99, employeeShare: 202.5, employerShare: 427.5 },
  { minSalary: 4750, maxSalary: 5249.99, employeeShare: 225, employerShare: 475 },
  { minSalary: 16750, maxSalary: 17249.99, employeeShare: 765, employerShare: 1615 },
  { minSalary: 24750, maxSalary: 99999999.99, employeeShare: 900, employerShare: 1900 },
];

describe("computeSss", () => {
  it("returns floor bracket for low salary", () => {
    const result = computeSss(3000, BRACKETS);
    expect(result.employeeShare).toBe(180);
    expect(result.employerShare).toBe(380);
  });

  it("returns correct bracket for mid-range salary", () => {
    const result = computeSss(4500, BRACKETS);
    expect(result.employeeShare).toBe(202.5);
    expect(result.employerShare).toBe(427.5);
  });

  it("returns ceiling bracket for high salary", () => {
    const result = computeSss(50000, BRACKETS);
    expect(result.employeeShare).toBe(900);
    expect(result.employerShare).toBe(1900);
  });

  it("handles exact boundary value", () => {
    const result = computeSss(4250, BRACKETS);
    expect(result.employeeShare).toBe(202.5);
  });

  it("handles salary at bracket ceiling", () => {
    const result = computeSss(16770, BRACKETS);
    expect(result.employeeShare).toBe(765);
    expect(result.employerShare).toBe(1615);
  });
});
