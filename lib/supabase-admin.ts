import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAdminKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseAdminKey) {
  throw new Error(
    "Supabase URL or key is not defined in environment variables.",
  );
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseAdminKey);
