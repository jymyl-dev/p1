-- ============================================================================
-- JWT Custom Claims Hook
-- Injects user_role and account_id into the JWT for RLS and middleware use.
-- Must be registered in Supabase Dashboard > Auth > Hooks > Custom Access Token
-- ============================================================================

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  claims jsonb;
  user_role text;
  user_account_id uuid;
BEGIN
  SELECT role, account_id
  INTO user_role, user_account_id
  FROM public.users
  WHERE id = (event->>'user_id')::uuid;

  claims := event->'claims';

  IF user_role IS NOT NULL THEN
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    claims := jsonb_set(claims, '{account_id}', to_jsonb(user_account_id));
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Grant execute to supabase_auth_admin (required for auth hooks)
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;

-- ============================================================================
-- Helper function: get current user's role
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- ============================================================================
-- Helper function: get current user's account_id
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_account_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT account_id FROM public.users WHERE id = auth.uid();
$$;

-- ============================================================================
-- Helper function: get current user's employee_id
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_employee_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT employee_id FROM public.users WHERE id = auth.uid();
$$;

-- ============================================================================
-- RLS: accounts
-- ============================================================================

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON accounts
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_read_own" ON accounts
  FOR SELECT USING (id = public.current_user_account_id());

-- ============================================================================
-- RLS: users
-- ============================================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON users
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON users
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON users
  FOR SELECT USING (id = auth.uid() AND public.current_user_role() = 'employee');

-- ============================================================================
-- RLS: employees
-- ============================================================================

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON employees
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON employees
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON employees
  FOR SELECT USING (
    id = public.current_user_employee_id()
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: holidays
-- ============================================================================

ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON holidays
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON holidays
  FOR ALL USING (
    (account_id = public.current_user_account_id() OR account_id IS NULL)
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_read" ON holidays
  FOR SELECT USING (
    (account_id = public.current_user_account_id() OR account_id IS NULL)
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: attendance_records
-- ============================================================================

ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON attendance_records
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON attendance_records
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON attendance_records
  FOR SELECT USING (
    employee_id = public.current_user_employee_id()
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: payroll_periods
-- ============================================================================

ALTER TABLE payroll_periods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON payroll_periods
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON payroll_periods
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_read_approved" ON payroll_periods
  FOR SELECT USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'employee'
    AND status IN ('approved', 'paid')
  );

-- ============================================================================
-- RLS: payroll_entries
-- ============================================================================

ALTER TABLE payroll_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON payroll_entries
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON payroll_entries
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON payroll_entries
  FOR SELECT USING (
    employee_id = public.current_user_employee_id()
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: payroll_entry_deductions
-- ============================================================================

ALTER TABLE payroll_entry_deductions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON payroll_entry_deductions
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON payroll_entry_deductions
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON payroll_entry_deductions
  FOR SELECT USING (
    payroll_entry_id IN (
      SELECT id FROM payroll_entries WHERE employee_id = public.current_user_employee_id()
    )
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: employee_loans
-- ============================================================================

ALTER TABLE employee_loans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON employee_loans
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON employee_loans
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

CREATE POLICY "employee_self" ON employee_loans
  FOR SELECT USING (
    employee_id = public.current_user_employee_id()
    AND public.current_user_role() = 'employee'
  );

-- ============================================================================
-- RLS: account_settings
-- ============================================================================

ALTER TABLE account_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON account_settings
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON account_settings
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- RLS: sss_contribution_table
-- ============================================================================

ALTER TABLE sss_contribution_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON sss_contribution_table
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON sss_contribution_table
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- RLS: philhealth_contribution_table
-- ============================================================================

ALTER TABLE philhealth_contribution_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON philhealth_contribution_table
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON philhealth_contribution_table
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- RLS: pagibig_contribution_table
-- ============================================================================

ALTER TABLE pagibig_contribution_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON pagibig_contribution_table
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON pagibig_contribution_table
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- RLS: tax_brackets
-- ============================================================================

ALTER TABLE tax_brackets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON tax_brackets
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON tax_brackets
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- RLS: day_type_multipliers
-- ============================================================================

ALTER TABLE day_type_multipliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "super_admin_all" ON day_type_multipliers
  FOR ALL USING (public.current_user_role() = 'super_admin');

CREATE POLICY "admin_own_account" ON day_type_multipliers
  FOR ALL USING (
    account_id = public.current_user_account_id()
    AND public.current_user_role() = 'admin'
  );

-- ============================================================================
-- Performance Indexes
-- ============================================================================

CREATE INDEX idx_employees_account ON employees(account_id);
CREATE INDEX idx_attendance_employee_date ON attendance_records(account_id, employee_id, date);
CREATE INDEX idx_attendance_period ON attendance_records(account_id, date);
CREATE INDEX idx_payroll_entries_period ON payroll_entries(account_id, payroll_period_id);
CREATE INDEX idx_payroll_entries_employee ON payroll_entries(account_id, employee_id);
CREATE INDEX idx_employee_loans_active ON employee_loans(account_id, employee_id) WHERE status = 'active';
CREATE INDEX idx_holidays_date ON holidays(date, account_id);
CREATE INDEX idx_sss_account_year ON sss_contribution_table(account_id, effective_year);
CREATE INDEX idx_philhealth_account_year ON philhealth_contribution_table(account_id, effective_year);
CREATE INDEX idx_pagibig_account_year ON pagibig_contribution_table(account_id, effective_year);
CREATE INDEX idx_tax_brackets_account_year ON tax_brackets(account_id, effective_year);
CREATE INDEX idx_day_type_multipliers_account_year ON day_type_multipliers(account_id, effective_year);
