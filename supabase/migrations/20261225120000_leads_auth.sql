-- Leads table with per-user access (Supabase Auth + RLS).
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.

CREATE TABLE IF NOT EXISTS public.leads (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'lost')),
  user_id uuid REFERENCES auth.users(id)
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'leads_email_key'
  ) THEN
    ALTER TABLE public.leads ADD CONSTRAINT leads_email_key UNIQUE (email);
  END IF;
END $$;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Table privileges (automatic grants are off in this project)
REVOKE ALL ON public.leads FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;

-- Policies: signed-in users see and change only their own leads
DROP POLICY IF EXISTS "anon can read leads" ON public.leads;

DROP POLICY IF EXISTS "users read own leads" ON public.leads;
CREATE POLICY "users read own leads" ON public.leads
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users insert own leads" ON public.leads;
CREATE POLICY "users insert own leads" ON public.leads
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users update own leads" ON public.leads;
CREATE POLICY "users update own leads" ON public.leads
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);