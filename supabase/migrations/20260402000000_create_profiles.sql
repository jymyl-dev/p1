-- =============================================================================
-- profiles table
-- Extends auth.users with app-specific fields per PAYROLL_PLAN.md Section 1.1.
-- Synced automatically via the handle_new_user trigger on auth.users inserts.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid REFERENCES public.accounts(id),
  role text NOT NULL DEFAULT 'employee'
    CHECK (role IN ('super_admin', 'admin', 'employee')),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL DEFAULT '',
  requires_password_update boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for tenant-scoped queries
CREATE INDEX IF NOT EXISTS profiles_account_id_idx ON public.profiles(account_id);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Super admins can access all profiles"
  ON public.profiles FOR ALL
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin'
  );

CREATE POLICY "Admins can access profiles in their account"
  ON public.profiles FOR ALL
  USING (
    account_id = (SELECT account_id FROM public.profiles WHERE id = auth.uid())
    AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
  );

CREATE POLICY "Users can read their own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- =============================================================================
-- handle_new_user trigger
-- On every INSERT into auth.users, create a matching public.profiles row.
-- Reads role and account_id from raw_user_meta_data (set during admin.createUser).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, account_id, requires_password_update)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'user_role', 'employee'),
    (NEW.raw_user_meta_data->>'account_id')::uuid,
    true
  );
  RETURN NEW;
END;
$$;

-- Drop existing trigger if any, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
