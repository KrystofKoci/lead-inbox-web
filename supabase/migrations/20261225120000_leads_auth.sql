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

  CREATE TABLE IF NOT EXISTS public.lead_notes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id bigint NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  body text NOT NULL CHECK (length(trim(body)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lead_status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id bigint NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  old_status text NOT NULL,
  new_status text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_status_history ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON public.lead_notes TO authenticated;
GRANT SELECT, INSERT ON public.lead_status_history TO authenticated;
GRANT ALL ON public.lead_notes, public.lead_status_history TO service_role;

DROP POLICY IF EXISTS "users read own notes" ON public.lead_notes;
CREATE POLICY "users read own notes" ON public.lead_notes
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users insert notes on own leads" ON public.lead_notes;
CREATE POLICY "users insert notes on own leads" ON public.lead_notes
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = lead_id AND l.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "users delete own notes" ON public.lead_notes;
CREATE POLICY "users delete own notes" ON public.lead_notes
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users read own history" ON public.lead_status_history;
CREATE POLICY "users read own history" ON public.lead_status_history
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users insert own history" ON public.lead_status_history;
CREATE POLICY "users insert own history" ON public.lead_status_history
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.log_lead_status_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.lead_status_history (lead_id, user_id, old_status, new_status)
    VALUES (NEW.id, NEW.user_id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS leads_status_history ON public.leads;
CREATE TRIGGER leads_status_history
  AFTER UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.log_lead_status_change();

  CREATE TABLE IF NOT EXISTS public.lead_scores (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id bigint NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) DEFAULT auth.uid(),
  ai_score smallint NOT NULL CHECK (ai_score BETWEEN 1 AND 10),
  ai_reason text NOT NULL,
  model text NOT NULL,
  human_score smallint CHECK (human_score BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_scores ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.lead_scores TO authenticated;
GRANT ALL ON public.lead_scores TO service_role;

DROP POLICY IF EXISTS "users read own scores" ON public.lead_scores;
CREATE POLICY "users read own scores" ON public.lead_scores
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users insert scores on own leads" ON public.lead_scores;
CREATE POLICY "users insert scores on own leads" ON public.lead_scores
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = lead_id AND l.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "users update own scores" ON public.lead_scores;
CREATE POLICY "users update own scores" ON public.lead_scores
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);