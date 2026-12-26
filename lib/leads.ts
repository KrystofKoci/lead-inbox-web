import { createSupabaseServerClient } from "./supabase-server";
import { Lead } from "../types";

// Data access layer: all functions that read or write the leads, lead_notes,
// lead_status_history and lead_scores tables.
const LEADS_TABLE = "leads";

// Loads all leads of the signed-in user, ordered by id.
// RLS in the database returns only the rows owned by the signed-in user.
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

// Inserts a new lead and assigns it to the signed-in user (user_id).
// Returns the inserted lead or an error. A duplicate email has its own message (code 23505).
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

// Changes the status of a lead. A database trigger also writes the change to the history.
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

// Updates the name, email and phone of a lead. A duplicate email returns a clear message.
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

// Deletes a lead. Its notes and scores are deleted automatically (ON DELETE CASCADE).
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

// Loads one lead by id. Returns null if it does not exist or the user has no access to it.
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

// Loads the notes of a lead, newest first.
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

// Saves a new note for a lead. The database fills in user_id (DEFAULT auth.uid()).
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

// Loads the status change history of a lead, newest first. Rows are written by a trigger.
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

// Saves an AI score as a new row, so the full score history is kept.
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

// Returns the latest AI score of a lead, or null if it has not been scored yet.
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

// Saves the human rating on the most recent AI score of a lead.
export async function setHumanScore(
  leadId: number,
  humanScore: number,
): Promise<{ error: string | null }> {
  const supabase = await createSupabaseServerClient();

  // Find the id of the latest score row for this lead.
  // RLS limits the query to rows owned by the signed-in user.
  const { data: latest, error: findError } = await supabase
    .from("lead_scores")
    .select("id")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (findError || !latest) {
    console.error(
      "Error finding latest score:",
      findError?.message,
      findError?.code,
      findError?.details,
      findError?.hint,
    );
    return { error: "There is no AI score to rate yet." };
  }

  // Write the human rating into that row.
  const { error } = await supabase
    .from("lead_scores")
    .update({ human_score: humanScore })
    .eq("id", latest.id);

  if (error) {
    console.error(
      "Error saving human score:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { error: "Human score could not be saved." };
  }

  return { error: null };
}

// Counts the scores that have a human rating and how many of them
// are within 1 point of the AI score.
export async function getAgreement(): Promise<{
  agreed: number;
  total: number;
  error: string | null;
}> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("lead_scores")
    .select("ai_score, human_score")
    .not("human_score", "is", null);

  if (error) {
    console.error(
      "Error fetching agreement:",
      error.message,
      error.code,
      error.details,
      error.hint,
    );
    return { agreed: 0, total: 0, error: "Agreement could not be loaded." };
  }

  const rows = data ?? [];

  // A score "agrees" when the AI and the human rating differ by at most 1.
  const agreed = rows.filter(
    (row) => Math.abs(row.ai_score - (row.human_score ?? 0)) <= 1,
  ).length;

  return { agreed, total: rows.length, error: null };
}
