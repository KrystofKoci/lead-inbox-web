import { createClient } from "@supabase/supabase-js";
import { Lead } from "../types";

// Client without sign-in (anonymous access). It is not used anywhere at the moment;
// reads go through lib/supabase-server.ts. You can delete this file.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Supabase URL or key is not defined in environment variables.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
