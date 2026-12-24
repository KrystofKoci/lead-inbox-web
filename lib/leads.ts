import { supabase } from "./supabase";
import { Lead } from "../types";

export async function getLeads(): Promise<{
  leads: Lead[];
  error: string | null;
}> {
  const { data, error } = await supabase.from("leads").select("*");

  if (error) {
    console.error(
      "Error fetching leads:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { leads: [], error: "Leads could not be loaded." };
  }

  return { leads: data as Lead[], error: null };
}
