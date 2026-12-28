-- Signed-in users may delete their own leads.
GRANT DELETE ON public.leads TO authenticated;

DROP POLICY IF EXISTS "users delete own leads" ON public.leads;
CREATE POLICY "users delete own leads" ON public.leads
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- An email must be unique per user, not across all users.
ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_email_key;
ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_user_email_key;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_user_email_key UNIQUE (user_id, email);