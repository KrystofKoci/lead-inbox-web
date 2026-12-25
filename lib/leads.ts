import { createSupabaseServerClient } from "./supabase-server";
import { Lead } from "../types";

const LEADS_TABLE = "leads";

export async function getLeads(): Promise<{
  leads: Lead[];
  error: string | null;
}> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(LEADS_TABLE)
    .select("id, name, email, phone, status")
    .order("id");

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

export async function addLead(
  lead: Omit<Lead, "id" | "status">,
): Promise<{ data: Lead | null; error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "You must be signed in." };
  }

  const { data, error } = await supabase
    .from(LEADS_TABLE)
    .insert({ ...lead, user_id: user.id })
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

    if (error.code === "23505") {
      return { data: null, error: "A lead with this email already exists." };
    }

    return { data: null, error: "Lead could not be inserted." };
  }

  return { data, error: null };
}

export async function updateLeadStatus(
  id: number,
  status: Lead["status"],
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from(LEADS_TABLE)
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error(
      "Error updating lead status:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { error: "Lead status could not be updated." };
  }

  return { error: null };
}

export async function updateLead(
  id: number,
  lead: { name: string; email: string; phone: string | null },
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from(LEADS_TABLE).update(lead).eq("id", id);

  if (error) {
    console.error(
      "Error updating lead:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );

    if (error.code === "23505") {
      return { error: "A lead with this email already exists." };
    }

    return { error: "Lead could not be updated." };
  }

  return { error: null };
}

export async function deleteLead(
  id: number,
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from(LEADS_TABLE).delete().eq("id", id);

  if (error) {
    console.error(
      "Error deleting lead:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { error: "Lead could not be deleted." };
  }

  return { error: null };
}
