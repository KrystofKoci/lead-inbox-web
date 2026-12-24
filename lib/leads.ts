import { supabase } from "./supabase";
import { Lead } from "../types";
import { supabaseAdmin } from "./supabase-admin";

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

const LEADS_TABLE = "leads";

export async function addLead(
  lead: Omit<Lead, "status">,
): Promise<{ data: Lead | null; error: string | null }> {
  const { data, error } = await supabaseAdmin
    .from(LEADS_TABLE)
    .insert(lead)
    .select("name, email, phone, id, status")
    .single();

  if (error) {
    console.error(
      "Error inserting lead:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { data: null, error: "Lead could not be inserted." };
  }
  return { data, error: null };
}

