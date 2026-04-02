import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  date,
  numeric,
  integer,
  time,
  unique,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// 1.1 Tenant & Auth
// ---------------------------------------------------------------------------

export const accounts = pgTable("accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  tinNumber: text("tin_number").notNull(),
  address: text("address"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const employees = pgTable(
  "employees",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id")
      .references(() => accounts.id)
      .notNull(),
    firstName: text("first_name").notNull(),
    middleName: text("middle_name"),
    lastName: text("last_name").notNull(),
    tinNumber: text("tin_number"),
    sssNumber: text("sss_number"),
    philhealthNumber: text("philhealth_number"),
    pagibigNumber: text("pagibig_number"),
    address: text("address"),
    employmentType: text("employment_type", {
      enum: ["regular", "contractual", "probationary"],
    }).notNull(),
    employmentStart: date("employment_start").notNull(),
    employmentEnd: date("employment_end"),
    payType: text("pay_type", { enum: ["daily", "monthly"] }).notNull(),
    dailyRate: numeric("daily_rate", { precision: 12, scale: 2 }),
    monthlyRate: numeric("monthly_rate", { precision: 12, scale: 2 }),
    allowance: numeric("allowance", { precision: 12, scale: 2 }).default("0").notNull(),
    fringeBenefits: numeric("fringe_benefits", { precision: 12, scale: 2 }).default("0").notNull(),
    status: text("status", {
      enum: ["active", "resigned", "terminated", "on_leave"],
    })
      .default("active")
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [unique("employees_account_tin").on(table.accountId, table.tinNumber)],
);

export const users = pgTable("users", {
  id: uuid("id").primaryKey(), // references auth.users(id)
  accountId: uuid("account_id").references(() => accounts.id),
  role: text("role", {
    enum: ["super_admin", "admin", "employee"],
  }).notNull(),
  email: text("email").unique().notNull(),
  fullName: text("full_name").notNull(),
  employeeId: uuid("employee_id").references(() => employees.id),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 1.3 Time & Attendance
// ---------------------------------------------------------------------------

export const holidays = pgTable("holidays", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id").references(() => accounts.id), // NULL = nationwide
  name: text("name").notNull(),
  date: date("date").notNull(),
  type: text("type", {
    enum: ["regular", "special_non_working", "double"],
  }).notNull(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const DAY_TYPES = [
  "regular",
  "rest_day",
  "special_holiday",
  "special_holiday_rest_day",
  "regular_holiday",
  "regular_holiday_rest_day",
  "double_holiday",
  "double_holiday_rest_day",
] as const;

export type DayType = (typeof DAY_TYPES)[number];

export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id")
      .references(() => accounts.id)
      .notNull(),
    employeeId: uuid("employee_id")
      .references(() => employees.id)
      .notNull(),
    date: date("date").notNull(),
    dayType: text("day_type", { enum: DAY_TYPES }).default("regular").notNull(),
    hoursWorked: numeric("hours_worked", { precision: 4, scale: 2 }).default("0").notNull(),
    overtimeHours: numeric("overtime_hours", { precision: 4, scale: 2 }).default("0").notNull(),
    nightDiffHours: numeric("night_diff_hours", { precision: 4, scale: 2 }).default("0").notNull(),
    isAbsent: boolean("is_absent").default(false).notNull(),
    absenceWithPay: boolean("absence_with_pay").default(false).notNull(),
    remarks: text("remarks"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("attendance_employee_date").on(table.accountId, table.employeeId, table.date),
  ],
);

// ---------------------------------------------------------------------------
// 1.4 Payroll
// ---------------------------------------------------------------------------

export const payrollPeriods = pgTable(
  "payroll_periods",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id")
      .references(() => accounts.id)
      .notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    status: text("status", {
      enum: ["draft", "computing", "review", "approved", "paid"],
    })
      .default("draft")
      .notNull(),
    createdBy: uuid("created_by").references(() => users.id),
    approvedBy: uuid("approved_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("payroll_periods_account_dates").on(table.accountId, table.startDate, table.endDate),
  ],
);

export const payrollEntries = pgTable(
  "payroll_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id")
      .references(() => accounts.id)
      .notNull(),
    payrollPeriodId: uuid("payroll_period_id")
      .references(() => payrollPeriods.id)
      .notNull(),
    employeeId: uuid("employee_id")
      .references(() => employees.id)
      .notNull(),
    daysWorked: numeric("days_worked", { precision: 5, scale: 2 }),
    totalHoursWorked: numeric("total_hours_worked", { precision: 6, scale: 2 }),
    totalOtHours: numeric("total_ot_hours", { precision: 6, scale: 2 }),
    basicPay: numeric("basic_pay", { precision: 12, scale: 2 }).notNull(),
    overtimePay: numeric("overtime_pay", { precision: 12, scale: 2 }).notNull(),
    holidayPay: numeric("holiday_pay", { precision: 12, scale: 2 }).notNull(),
    nightDiffPay: numeric("night_diff_pay", { precision: 12, scale: 2 }).notNull(),
    allowance: numeric("allowance", { precision: 12, scale: 2 }).notNull(),
    grossPay: numeric("gross_pay", { precision: 12, scale: 2 }).notNull(),
    sssEe: numeric("sss_ee", { precision: 12, scale: 2 }).notNull(),
    sssEr: numeric("sss_er", { precision: 12, scale: 2 }).notNull(),
    philhealthEe: numeric("philhealth_ee", { precision: 12, scale: 2 }).notNull(),
    philhealthEr: numeric("philhealth_er", { precision: 12, scale: 2 }).notNull(),
    pagibigEe: numeric("pagibig_ee", { precision: 12, scale: 2 }).notNull(),
    pagibigEr: numeric("pagibig_er", { precision: 12, scale: 2 }).notNull(),
    withholdingTax: numeric("withholding_tax", { precision: 12, scale: 2 }).notNull(),
    otherDeductions: numeric("other_deductions", { precision: 12, scale: 2 }).notNull(),
    totalDeductions: numeric("total_deductions", { precision: 12, scale: 2 }).notNull(),
    netPay: numeric("net_pay", { precision: 12, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("payroll_entries_period_employee").on(
      table.accountId,
      table.payrollPeriodId,
      table.employeeId,
    ),
  ],
);

export const DEDUCTION_TYPES = [
  "cash_advance",
  "sss_salary_loan",
  "sss_calamity_loan",
  "pagibig_calamity_loan",
  "pagibig_mp_loan",
  "pagibig_housing_loan",
  "company_loan",
  "other",
] as const;

export type DeductionType = (typeof DEDUCTION_TYPES)[number];

export const payrollEntryDeductions = pgTable("payroll_entry_deductions", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  payrollEntryId: uuid("payroll_entry_id")
    .references(() => payrollEntries.id)
    .notNull(),
  deductionType: text("deduction_type", { enum: DEDUCTION_TYPES }).notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
});

// ---------------------------------------------------------------------------
// 1.5 Loans
// ---------------------------------------------------------------------------

export const employeeLoans = pgTable("employee_loans", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  employeeId: uuid("employee_id")
    .references(() => employees.id)
    .notNull(),
  loanType: text("loan_type", { enum: DEDUCTION_TYPES }).notNull(),
  principalAmount: numeric("principal_amount", { precision: 12, scale: 2 }).notNull(),
  monthlyAmortization: numeric("monthly_amortization", { precision: 12, scale: 2 }).notNull(),
  remainingBalance: numeric("remaining_balance", { precision: 12, scale: 2 }).notNull(),
  startDate: date("start_date"),
  status: text("status", {
    enum: ["active", "paid", "cancelled"],
  })
    .default("active")
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// 1.6 Account-Level Configuration Tables
// ---------------------------------------------------------------------------

export const accountSettings = pgTable("account_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .unique()
    .notNull(),
  workingDaysPerMonth: integer("working_days_per_month").default(26).notNull(),
  standardHoursPerDay: integer("standard_hours_per_day").default(8).notNull(),
  nightDiffStart: time("night_diff_start").default("22:00").notNull(),
  nightDiffEnd: time("night_diff_end").default("06:00").notNull(),
  nightDiffRate: numeric("night_diff_rate", { precision: 5, scale: 4 }).default("0.1000").notNull(),
  payrollFrequency: text("payroll_frequency", {
    enum: ["monthly", "semi_monthly"],
  })
    .default("monthly")
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sssContributionTable = pgTable("sss_contribution_table", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  minSalary: numeric("min_salary", { precision: 12, scale: 2 }).notNull(),
  maxSalary: numeric("max_salary", { precision: 12, scale: 2 }).notNull(),
  employeeShare: numeric("employee_share", { precision: 12, scale: 2 }).notNull(),
  employerShare: numeric("employer_share", { precision: 12, scale: 2 }).notNull(),
  effectiveYear: integer("effective_year").notNull(),
});

export const philhealthContributionTable = pgTable("philhealth_contribution_table", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  minSalary: numeric("min_salary", { precision: 12, scale: 2 }).notNull(),
  maxSalary: numeric("max_salary", { precision: 12, scale: 2 }).notNull(),
  premiumRate: numeric("premium_rate", { precision: 5, scale: 4 }).notNull(),
  effectiveYear: integer("effective_year").notNull(),
});

export const pagibigContributionTable = pgTable("pagibig_contribution_table", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  minSalary: numeric("min_salary", { precision: 12, scale: 2 }).notNull(),
  maxSalary: numeric("max_salary", { precision: 12, scale: 2 }).notNull(),
  employeeRate: numeric("employee_rate", { precision: 5, scale: 4 }).notNull(),
  employerRate: numeric("employer_rate", { precision: 5, scale: 4 }).notNull(),
  employeeMax: numeric("employee_max", { precision: 12, scale: 2 }).notNull(),
  employerMax: numeric("employer_max", { precision: 12, scale: 2 }).notNull(),
  effectiveYear: integer("effective_year").notNull(),
});

export const taxBrackets = pgTable("tax_brackets", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  minIncome: numeric("min_income", { precision: 14, scale: 2 }).notNull(),
  maxIncome: numeric("max_income", { precision: 14, scale: 2 }), // NULL = no cap
  baseTax: numeric("base_tax", { precision: 14, scale: 2 }).notNull(),
  rate: numeric("rate", { precision: 5, scale: 4 }).notNull(),
  effectiveYear: integer("effective_year").notNull(),
});

export const dayTypeMultipliers = pgTable("day_type_multipliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id")
    .references(() => accounts.id)
    .notNull(),
  dayType: text("day_type", { enum: DAY_TYPES }).notNull(),
  regularMultiplier: numeric("regular_multiplier", { precision: 5, scale: 4 }).notNull(),
  overtimeMultiplier: numeric("overtime_multiplier", { precision: 5, scale: 4 }).notNull(),
  effectiveYear: integer("effective_year").notNull(),
});

// ---------------------------------------------------------------------------
// 1.7 Audit Log
// ---------------------------------------------------------------------------

export const AUDIT_ACTIONS = [
  "payroll_computed",
  "payroll_approved",
  "payroll_marked_paid",
  "loan_created",
  "loan_cancelled",
  "employee_created",
  "employee_updated",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id").references(() => accounts.id),
  userId: uuid("user_id").references(() => users.id),
  action: text("action", { enum: AUDIT_ACTIONS }).notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id"),
  metadata: text("metadata"), // JSON string for extra context
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
