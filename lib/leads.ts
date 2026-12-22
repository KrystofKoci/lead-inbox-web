import { supabase } from "./supabase";
import { Lead } from "../types";

export async function getLeads(): Promise<Lead[]> {
  const { data, error } = await supabase.from("leads").select("*");
  console.log(
    "Počet leadů z DB:",
    data?.length,
    "URL:",
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  );

  if (error) {
    console.error("Error fetching leads:", error);
    return [];
  }

  return data as Lead[];
}
