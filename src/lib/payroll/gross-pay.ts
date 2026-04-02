import type { DayType } from "@/lib/db/schema";
import type {
  EmployeePayrollInput,
  PayrollSettings,
  DayTypeMultiplier,
  GrossPayResult,
} from "./types";
import { roundCentavo } from "./types";
import { getMultiplier } from "./multipliers";

/**
 * Compute gross pay for one employee for one payroll period.
 *
 * Daily employees:
 *   basicPay = sum of (dailyRate × 1.0) for each worked day
 *   holidayPay = sum of (dailyRate × (multiplier - 1.0)) for non-regular days
 *
 * Monthly employees:
 *   basicPay = monthlyRate (fixed)
 *   holidayPay = sum of (dailyEquiv × (multiplier - 1.0)) for non-regular days
 *
 * OT/Night diff apply the same way for both pay types.
 */
export function computeGrossPay(
  employee: EmployeePayrollInput,
  settings: PayrollSettings,
  multiplierMap: Map<DayType, DayTypeMultiplier>,
): GrossPayResult {
  const { payType, dailyRate, monthlyRate, allowance, attendance } = employee;
  const { workingDaysPerMonth, standardHoursPerDay, nightDiffRate } = settings;

  // Derive rates
  const effectiveDailyRate =
    payType === "daily"
      ? (dailyRate ?? 0)
      : (monthlyRate ?? 0) / workingDaysPerMonth;

  const hourlyRate = effectiveDailyRate / standardHoursPerDay;

  let basicPay = 0;
  let holidayPay = 0;
  let overtimePay = 0;
  let nightDiffPay = 0;
  let daysWorked = 0;
  let totalHoursWorked = 0;
  let totalOtHours = 0;

  for (const day of attendance) {
    // Skip absent days (unless absence with pay)
    if (day.isAbsent && !day.absenceWithPay) continue;

    const mult = getMultiplier(multiplierMap, day.dayType);
    daysWorked += 1;
    totalHoursWorked += day.hoursWorked;
    totalOtHours += day.overtimeHours;

    if (payType === "daily") {
      // Daily: full multiplied rate per day
      basicPay += effectiveDailyRate * 1.0;
      holidayPay += effectiveDailyRate * (mult.regularMultiplier - 1.0);
    } else {
      // Monthly: base salary is fixed; only add holiday premium for non-regular days
      if (mult.regularMultiplier > 1.0) {
        holidayPay += effectiveDailyRate * (mult.regularMultiplier - 1.0);
      }
    }

    // Overtime pay
    if (day.overtimeHours > 0) {
      overtimePay += hourlyRate * mult.overtimeMultiplier * day.overtimeHours;
    }

    // Night differential
    if (day.nightDiffHours > 0) {
      nightDiffPay += hourlyRate * nightDiffRate * day.nightDiffHours;
    }
  }

  // Monthly employees: basicPay is the fixed monthly rate
  if (payType === "monthly") {
    basicPay = monthlyRate ?? 0;
  }

  const grossPay = basicPay + holidayPay + overtimePay + nightDiffPay + allowance;

  return {
    basicPay: roundCentavo(basicPay),
    holidayPay: roundCentavo(holidayPay),
    overtimePay: roundCentavo(overtimePay),
    nightDiffPay: roundCentavo(nightDiffPay),
    allowance: roundCentavo(allowance),
    grossPay: roundCentavo(grossPay),
    daysWorked,
    totalHoursWorked: roundCentavo(totalHoursWorked),
    totalOtHours: roundCentavo(totalOtHours),
  };
}
