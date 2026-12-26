import { createClient } from "@supabase/supabase-js";

// Client with the secret key that bypasses RLS. It is not used anywhere at the moment.
// It may only be used on the server. You can delete this file.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAdminKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseAdminKey) {
  throw new Error(
    "Supabase URL or key is not defined in environment variables.",
  );
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseAdminKey);
