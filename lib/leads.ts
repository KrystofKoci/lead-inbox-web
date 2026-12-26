import { createSupabaseServerClient } from "./supabase-server";
import { Lead } from "../types";
import { AI_MODEL, scoreLead } from "../lib/ai";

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

export async function getLead(
  id: number,
): Promise<{ lead: Lead | null; error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(LEADS_TABLE)
    .select("id, name, email, phone, status")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(
      "Error fetching lead:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { lead: null, error: "Lead could not be loaded." };
  }

  return { lead: data as Lead | null, error: null };
}

export async function getNotes(leadId: number) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lead_notes")
    .select("id, body, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(
      "Error fetching notes:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { notes: [], error: "Notes could not be loaded." };
  }

  return { notes: data, error: null };
}

export async function addNote(
  leadId: number,
  body: string,
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("lead_notes")
    .insert({ lead_id: leadId, body });

  if (error) {
    console.error(
      "Error inserting note:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { error: "Note could not be saved." };
  }

  return { error: null };
}

export async function getStatusHistory(leadId: number) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lead_status_history")
    .select("id, old_status, new_status, changed_at")
    .eq("lead_id", leadId)
    .order("changed_at", { ascending: false });

  if (error) {
    console.error(
      "Error fetching status history:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { history: [], error: "Status history could not be loaded." };
  }

  return { history: data, error: null };
}

export async function saveScore(
  leadId: number,
  score: number,
  reason: string,
  model: string,
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("lead_scores").insert({
    lead_id: leadId,
    ai_score: score,
    ai_reason: reason,
    model,
  });

  if (error) {
    console.error(
      "Error saving score:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { error: "Score could not be saved." };
  }

  return { error: null };
}

export async function getLatestScore(leadId: number) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lead_scores")
    .select("id, ai_score, ai_reason, human_score, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      "Error fetching score:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { score: null, error: "Score could not be loaded." };
  }

  return { score: data, error: null };
}
