import { supabase } from "./supabase";
import { Lead } from "../types";

export async function getLeads(): Promise<Lead[]> {
  const { data, error } = await supabase.from("leads").select("*");

  if (error) {
    console.error(
      "Error fetching leads:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return [];
  }

  return data as Lead[];
}
