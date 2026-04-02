import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import {
  payrollPeriods,
  payrollEntries,
  payrollEntryDeductions,
  employees,
  attendanceRecords,
  employeeLoans,
  accountSettings,
  sssContributionTable,
  philhealthContributionTable,
  pagibigContributionTable,
  taxBrackets,
  dayTypeMultipliers,
} from "@/lib/db/schema";
import { eq, and, between, sql } from "drizzle-orm";
import type {
  PayrollSettings,
  EmployeePayrollInput,
  AttendanceDay,
  SssBracket,
  PhilhealthBracket,
  PagibigBracket,
  TaxBracket,
  ActiveLoan,
  DayTypeMultiplier,
  PayrollEntryResult,
} from "./types";
import { roundCentavo } from "./types";
import { buildMultiplierMap } from "./multipliers";
import { computeGrossPay } from "./gross-pay";
import { computeSss } from "./deductions/sss";
import { computePhilhealth } from "./deductions/philhealth";
import { computePagibig } from "./deductions/pagibig";
import { computeWithholdingTax } from "./deductions/tax";
import { computeLoanDeductions } from "./deductions/loans";

// ---------------------------------------------------------------------------
// Helpers: convert Drizzle numeric strings → numbers
// ---------------------------------------------------------------------------

function num(value: string | null | undefined): number {
  if (value == null || value === "") return 0;
  return parseFloat(value);
}

// ---------------------------------------------------------------------------
// computePayroll — main orchestrator
// ---------------------------------------------------------------------------

export async function computePayroll(
  accountId: string,
  periodId: string,
): Promise<PayrollEntryResult[]> {
  // 1. Validate period exists and is in "draft" status
  const [period] = await db
    .select()
    .from(payrollPeriods)
    .where(and(eq(payrollPeriods.id, periodId), eq(payrollPeriods.accountId, accountId)));

  if (!period) throw new Error("Payroll period not found");
  if (period.status !== "draft") throw new Error(`Cannot compute: period status is "${period.status}", expected "draft"`);

  // Set status to "computing"
  await db
    .update(payrollPeriods)
    .set({ status: "computing", updatedAt: new Date() })
    .where(eq(payrollPeriods.id, periodId));

  try {
    // 2. Fetch all account config
    const [settings, sssBrackets, phBrackets, pgBrackets, txBrackets, dtMultipliers] =
      await Promise.all([
        db.select().from(accountSettings).where(eq(accountSettings.accountId, accountId)).then((r) => r[0]),
        db.select().from(sssContributionTable).where(eq(sssContributionTable.accountId, accountId)),
        db.select().from(philhealthContributionTable).where(eq(philhealthContributionTable.accountId, accountId)),
        db.select().from(pagibigContributionTable).where(eq(pagibigContributionTable.accountId, accountId)),
        db.select().from(taxBrackets).where(eq(taxBrackets.accountId, accountId)),
        db.select().from(dayTypeMultipliers).where(eq(dayTypeMultipliers.accountId, accountId)),
      ]);

    if (!settings) throw new Error("Account settings not configured");

    // Convert settings
    const payrollSettings: PayrollSettings = {
      workingDaysPerMonth: settings.workingDaysPerMonth,
      standardHoursPerDay: settings.standardHoursPerDay,
      nightDiffRate: num(settings.nightDiffRate),
      payrollFrequency: settings.payrollFrequency,
    };

    // Convert bracket rows to typed interfaces
    const sss: SssBracket[] = sssBrackets.map((r) => ({
      minSalary: num(r.minSalary),
      maxSalary: num(r.maxSalary),
      employeeShare: num(r.employeeShare),
      employerShare: num(r.employerShare),
    }));

    const philhealth: PhilhealthBracket[] = phBrackets.map((r) => ({
      minSalary: num(r.minSalary),
      maxSalary: num(r.maxSalary),
      premiumRate: num(r.premiumRate),
    }));

    const pagibig: PagibigBracket[] = pgBrackets.map((r) => ({
      minSalary: num(r.minSalary),
      maxSalary: num(r.maxSalary),
      employeeRate: num(r.employeeRate),
      employerRate: num(r.employerRate),
      employeeMax: num(r.employeeMax),
      employerMax: num(r.employerMax),
    }));

    const tax: TaxBracket[] = txBrackets.map((r) => ({
      minIncome: num(r.minIncome),
      maxIncome: r.maxIncome ? num(r.maxIncome) : null,
      baseTax: num(r.baseTax),
      rate: num(r.rate),
    }));

    const multipliers: DayTypeMultiplier[] = dtMultipliers.map((r) => ({
      dayType: r.dayType,
      regularMultiplier: num(r.regularMultiplier),
      overtimeMultiplier: num(r.overtimeMultiplier),
    }));

    const multiplierMap = buildMultiplierMap(multipliers);

    // 3. Fetch active employees for this account
    const activeEmployees = await db
      .select()
      .from(employees)
      .where(and(eq(employees.accountId, accountId), eq(employees.status, "active")));

    // 4. Fetch attendance records for the period date range
    const attendanceRows = await db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.accountId, accountId),
          between(attendanceRecords.date, period.startDate, period.endDate),
        ),
      );

    // Group attendance by employee
    const attendanceByEmployee = new Map<string, AttendanceDay[]>();
    for (const row of attendanceRows) {
      const days = attendanceByEmployee.get(row.employeeId) ?? [];
      days.push({
        date: row.date,
        dayType: row.dayType,
        hoursWorked: num(row.hoursWorked),
        overtimeHours: num(row.overtimeHours),
        nightDiffHours: num(row.nightDiffHours),
        isAbsent: row.isAbsent,
        absenceWithPay: row.absenceWithPay,
      });
      attendanceByEmployee.set(row.employeeId, days);
    }

    // 5. Fetch active loans for all employees
    const loanRows = await db
      .select()
      .from(employeeLoans)
      .where(and(eq(employeeLoans.accountId, accountId), eq(employeeLoans.status, "active")));

    const loansByEmployee = new Map<string, ActiveLoan[]>();
    for (const row of loanRows) {
      const loans = loansByEmployee.get(row.employeeId) ?? [];
      loans.push({
        id: row.id,
        loanType: row.loanType,
        monthlyAmortization: num(row.monthlyAmortization),
        remainingBalance: num(row.remainingBalance),
      });
      loansByEmployee.set(row.employeeId, loans);
    }

    // 6. Determine semi-monthly handling
    const isSemiMonthly = payrollSettings.payrollFrequency === "semi_monthly";
    const periodsPerYear = isSemiMonthly ? 24 : 12;
    const periodsPerMonth = isSemiMonthly ? 2 : 1;

    // For semi-monthly: mandatory deductions apply only on 2nd cutoff (endDate day >= 16)
    const endDay = parseInt(period.endDate.split("-")[2]!, 10);
    const isSecondCutoff = !isSemiMonthly || endDay >= 16;

    // 7. Compute payroll for each employee
    const results: PayrollEntryResult[] = [];

    for (const emp of activeEmployees) {
      const attendance = attendanceByEmployee.get(emp.id) ?? [];
      const empLoans = loansByEmployee.get(emp.id) ?? [];

      const input: EmployeePayrollInput = {
        employeeId: emp.id,
        payType: emp.payType,
        dailyRate: emp.dailyRate ? num(emp.dailyRate) : null,
        monthlyRate: emp.monthlyRate ? num(emp.monthlyRate) : null,
        allowance: num(emp.allowance),
        attendance,
      };

      // Gross pay
      const gross = computeGrossPay(input, payrollSettings, multiplierMap);

      // Monthly salary equivalent for deduction bracket lookups
      const monthlySalaryEquiv =
        emp.payType === "daily"
          ? num(emp.dailyRate) * payrollSettings.workingDaysPerMonth
          : num(emp.monthlyRate);

      // Mandatory deductions (0 on 1st cutoff for semi-monthly)
      const sssResult = isSecondCutoff ? computeSss(monthlySalaryEquiv, sss) : { employeeShare: 0, employerShare: 0 };
      const phResult = isSecondCutoff ? computePhilhealth(monthlySalaryEquiv, philhealth) : { employeeShare: 0, employerShare: 0 };
      const pgResult = isSecondCutoff ? computePagibig(monthlySalaryEquiv, pagibig) : { employeeShare: 0, employerShare: 0 };

      // Withholding tax
      const taxResult = computeWithholdingTax(
        gross.grossPay,
        {
          sssEe: sssResult.employeeShare,
          philhealthEe: phResult.employeeShare,
          pagibigEe: pgResult.employeeShare,
        },
        tax,
        periodsPerYear,
      );

      // Loan deductions
      const loanResults = computeLoanDeductions(empLoans, periodsPerMonth);
      const totalLoanDeductions = loanResults.reduce((sum, l) => sum + l.amountDeducted, 0);

      // Totals
      const totalDeductions = roundCentavo(
        sssResult.employeeShare +
        phResult.employeeShare +
        pgResult.employeeShare +
        taxResult.withholdingTax +
        totalLoanDeductions,
      );

      const netPay = roundCentavo(gross.grossPay - totalDeductions);

      results.push({
        employeeId: emp.id,
        gross,
        sss: sssResult,
        philhealth: phResult,
        pagibig: pgResult,
        tax: taxResult,
        loanDeductions: loanResults,
        otherDeductions: roundCentavo(totalLoanDeductions),
        totalDeductions,
        netPay,
      });
    }

    // 8. Write results in a transaction
    await db.transaction(async (tx) => {
      // Delete any existing entries for this period (in case of re-computation)
      const existingEntries = await tx
        .select({ id: payrollEntries.id })
        .from(payrollEntries)
        .where(eq(payrollEntries.payrollPeriodId, periodId));

      if (existingEntries.length > 0) {
        const entryIds = existingEntries.map((e) => e.id);
        for (const entryId of entryIds) {
          await tx.delete(payrollEntryDeductions).where(eq(payrollEntryDeductions.payrollEntryId, entryId));
        }
        await tx.delete(payrollEntries).where(eq(payrollEntries.payrollPeriodId, periodId));
      }

      // Insert new entries
      for (const result of results) {
        const [entry] = await tx
          .insert(payrollEntries)
          .values({
            accountId,
            payrollPeriodId: periodId,
            employeeId: result.employeeId,
            daysWorked: result.gross.daysWorked.toString(),
            totalHoursWorked: result.gross.totalHoursWorked.toString(),
            totalOtHours: result.gross.totalOtHours.toString(),
            basicPay: result.gross.basicPay.toString(),
            overtimePay: result.gross.overtimePay.toString(),
            holidayPay: result.gross.holidayPay.toString(),
            nightDiffPay: result.gross.nightDiffPay.toString(),
            allowance: result.gross.allowance.toString(),
            grossPay: result.gross.grossPay.toString(),
            sssEe: result.sss.employeeShare.toString(),
            sssEr: result.sss.employerShare.toString(),
            philhealthEe: result.philhealth.employeeShare.toString(),
            philhealthEr: result.philhealth.employerShare.toString(),
            pagibigEe: result.pagibig.employeeShare.toString(),
            pagibigEr: result.pagibig.employerShare.toString(),
            withholdingTax: result.tax.withholdingTax.toString(),
            otherDeductions: result.otherDeductions.toString(),
            totalDeductions: result.totalDeductions.toString(),
            netPay: result.netPay.toString(),
          })
          .returning({ id: payrollEntries.id });

        // Insert loan deduction line items
        if (result.loanDeductions.length > 0 && entry) {
          await tx.insert(payrollEntryDeductions).values(
            result.loanDeductions.map((loan) => ({
              accountId,
              payrollEntryId: entry.id,
              deductionType: loan.loanType as typeof payrollEntryDeductions.$inferInsert.deductionType,
              amount: loan.amountDeducted.toString(),
              description: `Loan ${loan.loanId}`,
            })),
          );
        }

        // Update loan remaining balances + auto-close when fully paid
        for (const loan of result.loanDeductions) {
          await tx
            .update(employeeLoans)
            .set({
              remainingBalance: sql`${employeeLoans.remainingBalance}::numeric - ${loan.amountDeducted}`,
              updatedAt: new Date(),
            })
            .where(eq(employeeLoans.id, loan.loanId));

          // Auto-close: if remaining balance is now <= 0, mark as paid
          await tx
            .update(employeeLoans)
            .set({ status: "paid", updatedAt: new Date() })
            .where(
              and(
                eq(employeeLoans.id, loan.loanId),
                sql`${employeeLoans.remainingBalance}::numeric <= 0`,
              ),
            );
        }
      }
    });

    // 9. Set status to "review"
    await db
      .update(payrollPeriods)
      .set({ status: "review", updatedAt: new Date() })
      .where(eq(payrollPeriods.id, periodId));

    await logAudit({
      accountId,
      action: "payroll_computed",
      entityType: "payroll_period",
      entityId: periodId,
      metadata: { employeeCount: results.length },
    });

    return results;
  } catch (error) {
    // Revert status to "draft" on failure
    await db
      .update(payrollPeriods)
      .set({ status: "draft", updatedAt: new Date() })
      .where(eq(payrollPeriods.id, periodId));
    throw error;
  }
}

// ---------------------------------------------------------------------------
// approvePayroll — review → approved
// ---------------------------------------------------------------------------

export async function approvePayroll(
  accountId: string,
  periodId: string,
  approvedBy: string,
): Promise<void> {
  const [period] = await db
    .select()
    .from(payrollPeriods)
    .where(and(eq(payrollPeriods.id, periodId), eq(payrollPeriods.accountId, accountId)));

  if (!period) throw new Error("Payroll period not found");
  if (period.status !== "review") throw new Error(`Cannot approve: period status is "${period.status}", expected "review"`);

  await db
    .update(payrollPeriods)
    .set({ status: "approved", approvedBy, updatedAt: new Date() })
    .where(eq(payrollPeriods.id, periodId));

  await logAudit({
    accountId,
    userId: approvedBy,
    action: "payroll_approved",
    entityType: "payroll_period",
    entityId: periodId,
  });
}

// ---------------------------------------------------------------------------
// markPayrollPaid — approved → paid
// ---------------------------------------------------------------------------

export async function markPayrollPaid(
  accountId: string,
  periodId: string,
): Promise<void> {
  const [period] = await db
    .select()
    .from(payrollPeriods)
    .where(and(eq(payrollPeriods.id, periodId), eq(payrollPeriods.accountId, accountId)));

  if (!period) throw new Error("Payroll period not found");
  if (period.status !== "approved") throw new Error(`Cannot mark paid: period status is "${period.status}", expected "approved"`);

  await db
    .update(payrollPeriods)
    .set({ status: "paid", updatedAt: new Date() })
    .where(eq(payrollPeriods.id, periodId));

  await logAudit({
    accountId,
    action: "payroll_marked_paid",
    entityType: "payroll_period",
    entityId: periodId,
  });
}
