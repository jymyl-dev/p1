# PAYROLL_PLAN.md — Multi-Tenant Payroll System

## Context

This plan designs a Philippine labor law-compliant, multi-tenant payroll system based on two source documents:
1. **Payroll Concept.pdf** — Business rules: employee types, day-type multipliers, night differential formula, mandatory deductions (SSS, PhilHealth, Pag-IBIG, Income Tax), loan types
2. **PAYROLL FOR August 2025.xlsx** — Real payroll data from BARO ENTERPRISES: daily time tracking, OT columns, monthly summary with deductions and net pay

The system must support multiple companies (tenants) with strict data isolation via `account_id` on every business table, enforced by Supabase RLS.

## Stack

- **Framework**: Next.js 15+ (App Router, Server Components)
- **Database**: PostgreSQL (Local) / Supabase (Production)
- **ORM**: Drizzle ORM (see Section 3 for rationale)
- **UI**: Tailwind CSS 4.0 + **shadcn/ui** (component library)
- **Validation**: Zod for all runtime schemas
- **Testing**: Vitest (unit + integration tests)
- **TypeScript**: 5.7+ strict mode, zero `any` policy, explicit return types
- **Monorepo**: Not needed — single Next.js app with well-organized `/src/lib/payroll/` module. The payroll engine is a pure TypeScript library within the app, fully testable in isolation. If future needs arise (e.g., separate API service, mobile app), can migrate to Turborepo later.

---

## 1. ERD / Database Schema

### 1.1 Tenant & Auth

**`accounts`** — Tenants (companies)
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| name | text | NOT NULL, Company Name |
| tin_number | text | NOT NULL |
| address | text | |
| is_active | boolean | default true |
| created_at / updated_at | timestamptz | |

**`users`** — Extends Supabase Auth
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, FK -> auth.users(id) |
| account_id | uuid | FK -> accounts(id), NULL for super_admin |
| role | text | CHECK: super_admin, admin, employee |
| email | text | UNIQUE, NOT NULL |
| full_name | text | NOT NULL |
| employee_id | uuid | FK -> employees(id), NULL unless role=employee |
| is_active | boolean | default true |
| created_at / updated_at | timestamptz | |

### 1.2 Employees

**`employees`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| first_name, middle_name, last_name | text | |
| tin_number, sss_number, philhealth_number, pagibig_number | text | |
| address | text | |
| employment_type | text | CHECK: regular, contractual, probationary |
| employment_start | date | NOT NULL |
| employment_end | date | NULL for open-ended |
| pay_type | text | CHECK: daily, monthly |
| daily_rate | numeric(12,2) | NULL if monthly |
| monthly_rate | numeric(12,2) | NULL if daily |
| allowance | numeric(12,2) | default 0 |
| fringe_benefits | numeric(12,2) | default 0 |
| status | text | CHECK: active, resigned, terminated, on_leave |
| created_at / updated_at | timestamptz | |

UNIQUE: `(account_id, tin_number)`

### 1.3 Time & Attendance

**`holidays`** — System-wide + per-account custom
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NULL = nationwide |
| name | text | NOT NULL |
| date | date | NOT NULL |
| type | text | CHECK: regular, special_non_working, double |
| year | integer | NOT NULL |

**`attendance_records`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| employee_id | uuid | FK -> employees(id), NOT NULL |
| date | date | NOT NULL |
| day_type | text | CHECK: regular, rest_day, special_holiday, special_holiday_rest_day, regular_holiday, regular_holiday_rest_day, double_holiday, double_holiday_rest_day |
| hours_worked | numeric(4,2) | default 0 |
| overtime_hours | numeric(4,2) | default 0 |
| night_diff_hours | numeric(4,2) | default 0 |
| is_absent | boolean | default false |
| absence_with_pay | boolean | default false |
| remarks | text | |

UNIQUE: `(account_id, employee_id, date)`

### 1.4 Payroll

**`payroll_periods`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| start_date / end_date | date | NOT NULL |
| status | text | CHECK: draft, computing, review, approved, paid |
| created_by / approved_by | uuid | FK -> users(id) |

UNIQUE: `(account_id, start_date, end_date)`

**`payroll_entries`** — One per employee per period
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| payroll_period_id | uuid | FK -> payroll_periods(id) |
| employee_id | uuid | FK -> employees(id) |
| days_worked | numeric(5,2) | |
| total_hours_worked / total_ot_hours | numeric(6,2) | |
| basic_pay, overtime_pay, holiday_pay, night_diff_pay, allowance | numeric(12,2) | |
| gross_pay | numeric(12,2) | Sum of earnings |
| sss_ee, sss_er, philhealth_ee, philhealth_er, pagibig_ee, pagibig_er | numeric(12,2) | |
| withholding_tax | numeric(12,2) | |
| other_deductions | numeric(12,2) | Loans + advances |
| total_deductions | numeric(12,2) | |
| net_pay | numeric(12,2) | gross - deductions |

UNIQUE: `(account_id, payroll_period_id, employee_id)`

**`payroll_entry_deductions`** — Itemized breakdown
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id) |
| payroll_entry_id | uuid | FK -> payroll_entries(id) |
| deduction_type | text | CHECK: cash_advance, sss_salary_loan, sss_calamity_loan, pagibig_calamity_loan, pagibig_mp_loan, pagibig_housing_loan, company_loan, other |
| amount | numeric(12,2) | |
| description | text | |

### 1.5 Loans

**`employee_loans`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| employee_id | uuid | FK -> employees(id) |
| loan_type | text | Same CHECK as deduction_type |
| principal_amount | numeric(12,2) | |
| monthly_amortization | numeric(12,2) | |
| remaining_balance | numeric(12,2) | |
| start_date | date | |
| status | text | CHECK: active, paid, cancelled |

### 1.6 Account-Level Configuration Tables

All configurable values are scoped to `account_id` so each tenant can maintain their own contribution schedules, tax brackets, and payroll settings. This allows tenants to operate on different effective years or custom rates without affecting others.

**`account_settings`** — Per-tenant payroll configuration
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL, UNIQUE |
| working_days_per_month | integer | default 26 |
| standard_hours_per_day | integer | default 8 |
| night_diff_start | time | default '22:00' (10 PM) |
| night_diff_end | time | default '06:00' (6 AM) |
| night_diff_rate | numeric(5,4) | default 0.10 (10%) |
| payroll_frequency | text | CHECK: monthly, semi_monthly |
| created_at / updated_at | timestamptz | |

**`sss_contribution_table`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| min_salary | numeric(12,2) | |
| max_salary | numeric(12,2) | |
| employee_share | numeric(12,2) | |
| employer_share | numeric(12,2) | |
| effective_year | integer | |

**`philhealth_contribution_table`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| min_salary | numeric(12,2) | |
| max_salary | numeric(12,2) | |
| premium_rate | numeric(5,4) | Percentage as decimal |
| effective_year | integer | |

**`pagibig_contribution_table`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| min_salary | numeric(12,2) | |
| max_salary | numeric(12,2) | |
| employee_rate | numeric(5,4) | |
| employer_rate | numeric(5,4) | |
| employee_max | numeric(12,2) | Cap amount |
| employer_max | numeric(12,2) | Cap amount |
| effective_year | integer | |

**`tax_brackets`**
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| min_income | numeric(14,2) | |
| max_income | numeric(14,2) | NULL = no cap |
| base_tax | numeric(14,2) | |
| rate | numeric(5,4) | Percentage as decimal |
| effective_year | integer | |

**`day_type_multipliers`** — Configurable per account
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| account_id | uuid | FK -> accounts(id), NOT NULL |
| day_type | text | CHECK: same as attendance day_type values |
| regular_multiplier | numeric(5,4) | e.g., 1.00, 1.30, 2.00 |
| overtime_multiplier | numeric(5,4) | e.g., 1.25, 1.69, 2.60 |
| effective_year | integer | |

Super Admin can seed default values when creating an account. Admins can then customize their own account's tables.

### 1.7 ER Relationships

```
accounts 1──1 account_settings
accounts 1──* users
accounts 1──* employees
accounts 1──* payroll_periods
accounts 1──* attendance_records
accounts 1──* holidays (custom)
accounts 1──* sss_contribution_table
accounts 1──* philhealth_contribution_table
accounts 1──* pagibig_contribution_table
accounts 1──* tax_brackets
accounts 1──* day_type_multipliers
employees 1──* attendance_records
employees 1──* payroll_entries
employees 1──* employee_loans
payroll_periods 1──* payroll_entries
payroll_entries 1──* payroll_entry_deductions
users *──1 employees (optional link for employee-role users)
```

---

## 2. Auth Flow — Supabase RLS

### 2.1 Authentication

- No self-registration. Super Admin/Admin create users via `supabase.auth.admin.createUser()`.
- JWT custom claims injected via Supabase `auth.hook` (on_token_created):
  - `user_role` (super_admin | admin | employee)
  - `account_id` (uuid | null)

### 2.2 RLS Policy Pattern (applied to every business table)

| Role | Policy |
|---|---|
| **super_admin** | Full access to ALL rows |
| **admin** | Full access WHERE `account_id` matches their own |
| **employee** | SELECT only, WHERE record links to their `employee_id` |

Configuration tables (SSS, PhilHealth, Pag-IBIG, tax brackets, day-type multipliers, account_settings): scoped by `account_id`, same RLS pattern as other business tables. Admins manage their own account's configuration.

### 2.3 Next.js Middleware

```
middleware.ts -> reads Supabase session -> role-based route protection:
  /super-admin/*  -> requires super_admin
  /admin/*        -> requires admin
  /employee/*     -> requires employee
```

Server Actions: always use `createServerClient()` from `@supabase/ssr` so RLS is enforced. Additional role checks in application code as defense-in-depth.

---

## 3. ORM Recommendation: **Drizzle ORM**

| Factor | Drizzle Wins Because |
|---|---|
| **RLS Compatibility** | Works directly with `postgres.js`/Supabase client — no interference with RLS. Prisma's connection pool fights RLS. |
| **Zod Integration** | `drizzle-zod` auto-generates Zod schemas from table definitions — no duplication. |
| **Bundle Size** | ~50KB vs Prisma's ~2MB engine binary. |
| **Edge/Serverless** | Native support, no Prisma Accelerate needed. |
| **SQL Transparency** | Payroll's complex aggregations map naturally to Drizzle's SQL-like API. |
| **Supabase Official** | Supabase recommends Drizzle as their primary ORM. |

**Connection strategy**: Local PostgreSQL via `postgres.js` in dev; Supabase connection pooler (Transaction mode) in production.

---

## 4. Payroll Computation Engine

### 4.1 Pipeline

```
[1] Fetch Employee Profile (pay_type, rates, allowance)
    |
[2] Fetch Attendance Records for period
    |
[3] Compute Gross Pay
    |-- Basic Pay (daily_rate x days OR monthly_rate)
    |-- Holiday Pay (day_type multipliers from account config)
    |-- Overtime Pay (OT multipliers from account config)
    |-- Night Differential (nightDiffRate x hourly_rate x night_hours)
    |-- Allowance
    |
[4] Compute Mandatory Deductions (all from account-level tables)
    |-- SSS (table lookup by monthly salary equivalent)
    |-- PhilHealth (% of monthly salary / 2)
    |-- Pag-IBIG (bracket lookup from pagibig_contribution_table)
    |-- Withholding Tax (annualized method per BIR, from tax_brackets)
    |
[5] Compute Other Deductions (active loans, cash advances)
    |
[6] Net Pay = Gross Pay - Total Deductions
    |
[7] Write payroll_entry + deductions in single DB transaction
```

### 4.2 Day Type Multipliers

Loaded from `day_type_multipliers` table per account. Default values (seeded on account creation, from Payroll Concept.pdf):

| Day Type | Regular | Overtime |
|---|---|---|
| Regular Workday | 100% | 125% |
| Rest Day / Special Holiday | 130% | 169% |
| Special Holiday + Rest Day | 150% | 195% |
| Regular Holiday | 200% | 260% |
| Regular Holiday + Rest Day | 260% | 338% |
| Double Holiday | 300% | 390% |
| Double Holiday + Rest Day | 390% | 507% |

### 4.3 Key Formulas

All configurable values read from `account_settings`:
- **Hourly Rate**: Daily -> `dailyRate / hoursPerDay` | Monthly -> `monthlyRate / (workingDaysPerMonth x hoursPerDay)`
- **Night Differential**: `hourlyRate x nightDiffRate x nightHours` (stacks with day-type multiplier)
- **Monthly Salary Equivalent** (for deduction lookups): Daily -> `dailyRate x workingDaysPerMonth` | Monthly -> `monthlyRate`

### 4.4 Engine File Structure

```
/src/lib/payroll/
  engine.ts          -- orchestrator
  gross-pay.ts       -- earnings computation
  multipliers.ts     -- day type multiplier loading + lookup
  deductions/
    sss.ts
    philhealth.ts
    pagibig.ts
    tax.ts           -- annualized withholding method
    loans.ts
  schemas.ts         -- Zod schemas for inputs/outputs
  types.ts           -- TypeScript interfaces
```

All functions are pure, typed, and deterministic. Orchestrator wraps in a DB transaction.

---

## 5. Phased Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
- Next.js 15+ project scaffold with App Router, TS strict, Tailwind 4.0
- Initialize shadcn/ui (`npx shadcn@latest init`) + install core components
- Set up Vitest with `vitest.config.ts` + test directory structure
- Drizzle ORM schema for all tables (including account-level config tables) + migrations
- Dual DB config: local PostgreSQL (dev) / Supabase (prod)
- Supabase Auth integration + JWT custom claims hook
- All RLS policies
- Next.js middleware for route protection
- Super Admin seed script (includes default contribution table templates)
- Role-guarded route group layouts: `/(super-admin)`, `/(admin)`, `/(employee)`

### Phase 2: Tenant & Employee Management (Weeks 3-4)
- Super Admin: Account CRUD -- on account creation, auto-seed default contribution tables, tax brackets, day-type multipliers, and account_settings for the new tenant
- Super Admin: User management (create admins)
- Admin: Employee CRUD with all profile fields
- Admin: Account Settings page -- manage SSS/PhilHealth/Pag-IBIG tables, tax brackets, day-type multipliers, payroll config (working days, hours, night diff times)
- Employee: View own profile
- Zod validation on all forms/server actions
- **Unit tests**: Zod schema validation tests

### Phase 3: Time & Attendance (Weeks 5-6)
- Holiday management (pre-seed PH national holidays + custom per account)
- Daily attendance entry (individual + bulk)
- Auto-detect day type from holiday calendar
- Track hours, OT, night differential, absence type
- Employee: view own attendance

### Phase 4: Core Payroll Engine (Weeks 7-9)
- Implement computation engine (Section 4) -- reads multipliers/rates from account-level config tables
- Admin: Create period -> trigger computation -> review -> approve
- Manual adjustments before approval
- Employee: view payslips for approved periods
- Payslip PDF generation
- **Unit tests**: Full payroll engine test suite
  - Gross pay computation (daily vs monthly, all day types)
  - Each deduction calculator (SSS, PhilHealth, Pag-IBIG, tax)
  - Night differential with OT stacking
  - Edge cases: zero-day employees, mid-month hires, loan balance < amortization
- **Integration tests**: Recreate BARO ENTERPRISES JAN 2025 payroll from Excel fixture data, verify values match

### Phase 5: Loans & Advanced Deductions (Weeks 10-11)
- Loan CRUD (all types: SSS, Pag-IBIG, company loans, cash advances)
- Auto-deduct during payroll computation
- Balance tracking, auto-close when paid

### Phase 6: Reporting & Polish (Weeks 12-14)
- Monthly payroll summary (matching BARO ENTERPRISES Excel format)
- Government remittance reports (SSS, PhilHealth, Pag-IBIG)
- Dashboards for each role
- Responsive design pass

### Phase 7: Hardening & Deployment (Weeks 15-16)
- RLS audit: integration tests verifying no cross-tenant data leakage
- Audit logging for payroll actions
- CI pipeline with `vitest run` on all PRs
- Vercel + Supabase production deployment

---

## 6. Project Structure

```
/
  vitest.config.ts
  /src
    /app
      /(auth)/login/page.tsx
      /(super-admin)/
        layout.tsx, dashboard/, accounts/, users/, settings/
      /(admin)/
        layout.tsx, dashboard/, employees/, attendance/, payroll/,
        loans/, reports/, settings/    <-- account config (contributions, multipliers)
      /(employee)/
        layout.tsx, dashboard/, payslips/, profile/
    /lib
      /db/schema.ts, index.ts, migrations/
      /supabase/client.ts, server.ts, middleware.ts, admin.ts
      /payroll/                        <-- computation engine (Section 4.4)
      /validations/                    <-- shared Zod schemas (augmenting drizzle-zod)
    /components
      /ui/                             <-- shadcn/ui components (Button, Card, Dialog, Table, Form, etc.)
      /forms/                          <-- composed form components
      /tables/                         <-- data tables (using shadcn DataTable pattern)
      /payslip/                        <-- payslip display/PDF components
    /middleware.ts
  /tests
    /unit
      /payroll/                        <-- pure engine tests (gross-pay, deductions, multipliers)
      /validations/                    <-- Zod schema tests
    /integration
      /auth/                           <-- role/RLS tests
      /payroll/                        <-- end-to-end computation against BARO ENTERPRISES fixture data
```

### shadcn/ui Components Used
Core: Button, Card, Dialog, Sheet, Table, Form, Input, Select, Badge, Tabs, Dropdown Menu, Toast, Skeleton, Data Table (with TanStack Table), Calendar/Date Picker

---

## 7. Key Design Decisions

| Decision | Rationale |
|---|---|
| Store computed payroll values | Payroll is a legal record -- must be immutable after approval |
| All config tables account-scoped | Each tenant can have different effective years, custom rates, or unique multipliers without affecting others |
| Day type stored on attendance | Admin may override auto-detected type |
| shadcn/ui over custom components | Accessible, consistent, themeable -- composable primitives that follow Radix UI patterns |
| Vitest for testing | Fast, native ESM/TS support, works seamlessly with Next.js and Drizzle |
| Annualized tax method | Standard BIR approach, handles mid-year hires correctly |
| Server Actions over API Routes | Type-safe mutations with less boilerplate; API routes for webhooks only |
| `account_id` on every business table | Enables efficient indexing + self-documenting queries alongside RLS |

---

## 8. Testing & Verification Plan

### Unit Tests (Vitest -- `tests/unit/`)
1. **Payroll Engine** (`tests/unit/payroll/`)
   - `gross-pay.test.ts` -- daily vs monthly employees, all 8 day types, OT computation
   - `night-diff.test.ts` -- night differential with/without OT stacking
   - `sss.test.ts` -- SSS lookup across salary brackets
   - `philhealth.test.ts` -- PhilHealth computation at various salary levels
   - `pagibig.test.ts` -- Pag-IBIG bracket logic (<=1500, <=10000, >10000)
   - `tax.test.ts` -- withholding tax annualized method across all 6 brackets
   - `loans.test.ts` -- amortization deduction, balance < amortization edge case
   - `engine.test.ts` -- full pipeline orchestration
2. **Validations** (`tests/unit/validations/`)
   - Zod schema tests for all input boundaries

### Integration Tests (`tests/integration/`)
3. **Auth/RLS** (`tests/integration/auth/`)
   - Login as each role, verify route protection
   - Cross-tenant data access returns empty results
   - Employee can only see own records
4. **Payroll Accuracy** (`tests/integration/payroll/`)
   - Recreate BARO ENTERPRISES JAN 2025 payroll from Excel fixture data
   - Verify computed values match within rounding tolerance (+/-1 peso)

### Manual Verification
5. **Schema**: `drizzle-kit push` locally, verify all tables/constraints/indexes
6. **Account Config**: Create new account, verify default contribution tables/multipliers seeded correctly
7. **End-to-End**: Create account -> add employees -> enter attendance -> run payroll -> verify payslip
