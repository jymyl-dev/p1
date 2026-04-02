import { describe, it, expect } from "vitest";
import { computeGrossPay } from "@/lib/payroll/gross-pay";
import { buildMultiplierMap } from "@/lib/payroll/multipliers";
import type { EmployeePayrollInput, PayrollSettings, DayTypeMultiplier } from "@/lib/payroll/types";

const ALL_MULTIPLIERS: DayTypeMultiplier[] = [
  { dayType: "regular", regularMultiplier: 1.0, overtimeMultiplier: 1.25 },
  { dayType: "rest_day", regularMultiplier: 1.3, overtimeMultiplier: 1.69 },
  { dayType: "special_holiday", regularMultiplier: 1.3, overtimeMultiplier: 1.69 },
  { dayType: "special_holiday_rest_day", regularMultiplier: 1.5, overtimeMultiplier: 1.95 },
  { dayType: "regular_holiday", regularMultiplier: 2.0, overtimeMultiplier: 2.6 },
  { dayType: "regular_holiday_rest_day", regularMultiplier: 2.6, overtimeMultiplier: 3.38 },
  { dayType: "double_holiday", regularMultiplier: 3.0, overtimeMultiplier: 3.9 },
  { dayType: "double_holiday_rest_day", regularMultiplier: 3.9, overtimeMultiplier: 5.07 },
];

const SETTINGS: PayrollSettings = {
  workingDaysPerMonth: 26,
  standardHoursPerDay: 8,
  nightDiffRate: 0.1,
  payrollFrequency: "monthly",
};

const multiplierMap = buildMultiplierMap(ALL_MULTIPLIERS);

function makeDay(
  overrides: Partial<{
    dayType: string;
    hoursWorked: number;
    overtimeHours: number;
    nightDiffHours: number;
    isAbsent: boolean;
    absenceWithPay: boolean;
  }> = {},
) {
  return {
    date: "2026-01-05",
    dayType: "regular" as const,
    hoursWorked: 8,
    overtimeHours: 0,
    nightDiffHours: 0,
    isAbsent: false,
    absenceWithPay: false,
    ...overrides,
  };
}

describe("computeGrossPay", () => {
  describe("daily employee", () => {
    it("computes basic pay for regular days", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: Array.from({ length: 22 }, () => makeDay()),
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      expect(result.basicPay).toBe(14190); // 645 * 22
      expect(result.holidayPay).toBe(0);
      expect(result.daysWorked).toBe(22);
      expect(result.grossPay).toBe(14190);
    });

    it("computes holiday pay for non-regular days", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: [
          makeDay({ dayType: "regular_holiday" }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      // basicPay = 645 * 1.0 = 645
      // holidayPay = 645 * (2.0 - 1.0) = 645
      expect(result.basicPay).toBe(645);
      expect(result.holidayPay).toBe(645);
      expect(result.grossPay).toBe(1290);
    });

    it("computes overtime pay", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: [
          makeDay({ overtimeHours: 3 }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      const hourlyRate = 645 / 8;
      // OT = hourlyRate * 1.25 * 3
      expect(result.overtimePay).toBe(Math.round(hourlyRate * 1.25 * 3 * 100) / 100);
    });

    it("computes night differential", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: [
          makeDay({ nightDiffHours: 2 }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      const hourlyRate = 645 / 8;
      // nightDiff = hourlyRate * 0.1 * 2
      expect(result.nightDiffPay).toBe(Math.round(hourlyRate * 0.1 * 2 * 100) / 100);
    });

    it("skips absent days without pay", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: [
          makeDay(),
          makeDay({ isAbsent: true }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      expect(result.daysWorked).toBe(1);
      expect(result.basicPay).toBe(645);
    });

    it("counts absence with pay", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 0,
        attendance: [
          makeDay({ isAbsent: true, absenceWithPay: true }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      expect(result.daysWorked).toBe(1);
      expect(result.basicPay).toBe(645);
    });

    it("includes allowance in gross pay", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "daily",
        dailyRate: 645,
        monthlyRate: null,
        allowance: 1000,
        attendance: [makeDay()],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      expect(result.allowance).toBe(1000);
      expect(result.grossPay).toBe(645 + 1000);
    });
  });

  describe("monthly employee", () => {
    it("uses fixed monthly rate as basic pay", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "monthly",
        dailyRate: null,
        monthlyRate: 20000,
        allowance: 0,
        attendance: Array.from({ length: 22 }, () => makeDay()),
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      expect(result.basicPay).toBe(20000);
      expect(result.holidayPay).toBe(0);
    });

    it("adds holiday premium for non-regular days", () => {
      const employee: EmployeePayrollInput = {
        employeeId: "e1",
        payType: "monthly",
        dailyRate: null,
        monthlyRate: 20000,
        allowance: 0,
        attendance: [
          makeDay({ dayType: "regular_holiday" }),
        ],
      };

      const result = computeGrossPay(employee, SETTINGS, multiplierMap);
      const dailyEquiv = 20000 / 26;
      // holidayPay = dailyEquiv * (2.0 - 1.0)
      expect(result.basicPay).toBe(20000);
      expect(result.holidayPay).toBe(Math.round(dailyEquiv * 1.0 * 100) / 100);
    });
  });

  it("returns zeros for empty attendance", () => {
    const employee: EmployeePayrollInput = {
      employeeId: "e1",
      payType: "daily",
      dailyRate: 645,
      monthlyRate: null,
      allowance: 0,
      attendance: [],
    };

    const result = computeGrossPay(employee, SETTINGS, multiplierMap);
    expect(result.basicPay).toBe(0);
    expect(result.daysWorked).toBe(0);
    expect(result.grossPay).toBe(0);
  });
});
