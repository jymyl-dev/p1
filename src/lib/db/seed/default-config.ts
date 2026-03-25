/**
 * Default configuration templates seeded into each new account.
 * Based on Philippine government rates for 2026.
 */

import type { DayType } from "../schema";

// ---------------------------------------------------------------------------
// Day Type Multipliers (Philippine Labor Code)
// ---------------------------------------------------------------------------

interface DayTypeMultiplierSeed {
  dayType: DayType;
  regularMultiplier: string;
  overtimeMultiplier: string;
}

export const DEFAULT_DAY_TYPE_MULTIPLIERS: DayTypeMultiplierSeed[] = [
  { dayType: "regular", regularMultiplier: "1.0000", overtimeMultiplier: "1.2500" },
  { dayType: "rest_day", regularMultiplier: "1.3000", overtimeMultiplier: "1.6900" },
  { dayType: "special_holiday", regularMultiplier: "1.3000", overtimeMultiplier: "1.6900" },
  { dayType: "special_holiday_rest_day", regularMultiplier: "1.5000", overtimeMultiplier: "1.9500" },
  { dayType: "regular_holiday", regularMultiplier: "2.0000", overtimeMultiplier: "2.6000" },
  { dayType: "regular_holiday_rest_day", regularMultiplier: "2.6000", overtimeMultiplier: "3.3800" },
  { dayType: "double_holiday", regularMultiplier: "3.0000", overtimeMultiplier: "3.9000" },
  { dayType: "double_holiday_rest_day", regularMultiplier: "3.9000", overtimeMultiplier: "5.0700" },
];

// ---------------------------------------------------------------------------
// Tax Brackets (BIR 2026)
// ---------------------------------------------------------------------------

interface TaxBracketSeed {
  minIncome: string;
  maxIncome: string | null;
  baseTax: string;
  rate: string;
}

export const DEFAULT_TAX_BRACKETS_2026: TaxBracketSeed[] = [
  { minIncome: "0.00", maxIncome: "250000.00", baseTax: "0.00", rate: "0.0000" },
  { minIncome: "250000.01", maxIncome: "400000.00", baseTax: "0.00", rate: "0.2000" },
  { minIncome: "400000.01", maxIncome: "800000.00", baseTax: "22500.00", rate: "0.2000" },
  { minIncome: "800000.01", maxIncome: "2000000.00", baseTax: "102500.00", rate: "0.2500" },
  { minIncome: "2000000.01", maxIncome: "8000000.00", baseTax: "402500.00", rate: "0.3000" },
  { minIncome: "8000000.01", maxIncome: null, baseTax: "2202500.00", rate: "0.3500" },
];

// ---------------------------------------------------------------------------
// Pag-IBIG Contribution Brackets
// ---------------------------------------------------------------------------

interface PagibigBracketSeed {
  minSalary: string;
  maxSalary: string;
  employeeRate: string;
  employerRate: string;
  employeeMax: string;
  employerMax: string;
}

export const DEFAULT_PAGIBIG_BRACKETS: PagibigBracketSeed[] = [
  {
    minSalary: "0.00",
    maxSalary: "1500.00",
    employeeRate: "0.0100",
    employerRate: "0.0200",
    employeeMax: "15.00",
    employerMax: "30.00",
  },
  {
    minSalary: "1500.01",
    maxSalary: "10000.00",
    employeeRate: "0.0200",
    employerRate: "0.0200",
    employeeMax: "200.00",
    employerMax: "200.00",
  },
  {
    minSalary: "10000.01",
    maxSalary: "99999999.99",
    employeeRate: "0.0200",
    employerRate: "0.0200",
    employeeMax: "200.00",
    employerMax: "200.00",
  },
];

// ---------------------------------------------------------------------------
// SSS Contribution Table (2024 schedule — simplified brackets)
// Based on Circular 2024-006. Full table has ~30 rows.
// This is a representative subset; the admin can import the full table.
// ---------------------------------------------------------------------------

interface SssBracketSeed {
  minSalary: string;
  maxSalary: string;
  employeeShare: string;
  employerShare: string;
}

export const DEFAULT_SSS_BRACKETS_2026: SssBracketSeed[] = [
  { minSalary: "0.00", maxSalary: "4249.99", employeeShare: "180.00", employerShare: "380.00" },
  { minSalary: "4250.00", maxSalary: "4749.99", employeeShare: "202.50", employerShare: "427.50" },
  { minSalary: "4750.00", maxSalary: "5249.99", employeeShare: "225.00", employerShare: "475.00" },
  { minSalary: "5250.00", maxSalary: "5749.99", employeeShare: "247.50", employerShare: "522.50" },
  { minSalary: "5750.00", maxSalary: "6249.99", employeeShare: "270.00", employerShare: "570.00" },
  { minSalary: "6250.00", maxSalary: "6749.99", employeeShare: "292.50", employerShare: "617.50" },
  { minSalary: "6750.00", maxSalary: "7249.99", employeeShare: "315.00", employerShare: "665.00" },
  { minSalary: "7250.00", maxSalary: "7749.99", employeeShare: "337.50", employerShare: "712.50" },
  { minSalary: "7750.00", maxSalary: "8249.99", employeeShare: "360.00", employerShare: "760.00" },
  { minSalary: "8250.00", maxSalary: "8749.99", employeeShare: "382.50", employerShare: "807.50" },
  { minSalary: "8750.00", maxSalary: "9249.99", employeeShare: "405.00", employerShare: "855.00" },
  { minSalary: "9250.00", maxSalary: "9749.99", employeeShare: "427.50", employerShare: "902.50" },
  { minSalary: "9750.00", maxSalary: "10249.99", employeeShare: "450.00", employerShare: "950.00" },
  { minSalary: "10250.00", maxSalary: "10749.99", employeeShare: "472.50", employerShare: "997.50" },
  { minSalary: "10750.00", maxSalary: "11249.99", employeeShare: "495.00", employerShare: "1045.00" },
  { minSalary: "11250.00", maxSalary: "11749.99", employeeShare: "517.50", employerShare: "1092.50" },
  { minSalary: "11750.00", maxSalary: "12249.99", employeeShare: "540.00", employerShare: "1140.00" },
  { minSalary: "12250.00", maxSalary: "12749.99", employeeShare: "562.50", employerShare: "1187.50" },
  { minSalary: "12750.00", maxSalary: "13249.99", employeeShare: "585.00", employerShare: "1235.00" },
  { minSalary: "13250.00", maxSalary: "13749.99", employeeShare: "607.50", employerShare: "1282.50" },
  { minSalary: "13750.00", maxSalary: "14249.99", employeeShare: "630.00", employerShare: "1330.00" },
  { minSalary: "14250.00", maxSalary: "14749.99", employeeShare: "652.50", employerShare: "1377.50" },
  { minSalary: "14750.00", maxSalary: "15249.99", employeeShare: "675.00", employerShare: "1425.00" },
  { minSalary: "15250.00", maxSalary: "15749.99", employeeShare: "697.50", employerShare: "1472.50" },
  { minSalary: "15750.00", maxSalary: "16249.99", employeeShare: "720.00", employerShare: "1520.00" },
  { minSalary: "16250.00", maxSalary: "16749.99", employeeShare: "742.50", employerShare: "1567.50" },
  { minSalary: "16750.00", maxSalary: "17249.99", employeeShare: "765.00", employerShare: "1615.00" },
  { minSalary: "17250.00", maxSalary: "17749.99", employeeShare: "787.50", employerShare: "1662.50" },
  { minSalary: "17750.00", maxSalary: "18249.99", employeeShare: "810.00", employerShare: "1710.00" },
  { minSalary: "18250.00", maxSalary: "18749.99", employeeShare: "832.50", employerShare: "1757.50" },
  { minSalary: "18750.00", maxSalary: "19249.99", employeeShare: "855.00", employerShare: "1805.00" },
  { minSalary: "19250.00", maxSalary: "19749.99", employeeShare: "877.50", employerShare: "1852.50" },
  { minSalary: "19750.00", maxSalary: "20249.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "20250.00", maxSalary: "20749.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "20750.00", maxSalary: "21249.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "21250.00", maxSalary: "21749.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "21750.00", maxSalary: "22249.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "22250.00", maxSalary: "22749.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "22750.00", maxSalary: "23249.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "23250.00", maxSalary: "23749.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "23750.00", maxSalary: "24249.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "24250.00", maxSalary: "24749.99", employeeShare: "900.00", employerShare: "1900.00" },
  { minSalary: "24750.00", maxSalary: "99999999.99", employeeShare: "900.00", employerShare: "1900.00" },
];

// ---------------------------------------------------------------------------
// PhilHealth Contribution (2026: 5% premium rate, split 50/50)
// ---------------------------------------------------------------------------

interface PhilhealthBracketSeed {
  minSalary: string;
  maxSalary: string;
  premiumRate: string;
}

export const DEFAULT_PHILHEALTH_BRACKETS_2026: PhilhealthBracketSeed[] = [
  { minSalary: "0.00", maxSalary: "10000.00", premiumRate: "0.0500" },
  { minSalary: "10000.01", maxSalary: "100000.00", premiumRate: "0.0500" },
  { minSalary: "100000.01", maxSalary: "99999999.99", premiumRate: "0.0500" },
];
