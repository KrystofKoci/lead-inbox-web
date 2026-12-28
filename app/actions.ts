"use server";

import { revalidatePath } from "next/cache";
import {
  addLead,
  addNote,
  deleteLead,
  getLead,
  getNotes,
  getStatusHistory,
  saveScore,
  setHumanScore,
  updateLead,
  updateLeadStatus,
} from "../lib/leads";
import type { Lead } from "../types";
import { AI_MODEL, scoreLead } from "../lib/ai";

// State returned by form actions: an error message (or null) and a success flag.
type ActionState = { error: string | null; success: boolean } | null;

// Simple email format check: something@something.something, without spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Adds a lead from the form: validates the name and email, saves the lead and refreshes the list.
export async function addLeadAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!name || !email) {
    return { error: "Name and email are required.", success: false };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", success: false };
  }

  const { error } = await addLead({ name, email, phone: phone || undefined });

  if (error) {
    return { error, success: false };
  }

  revalidatePath("/");
  return { error: null, success: true };
}

// Updates a lead from the form: same validation as adding, plus a check of the id.
export async function updateLeadAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!Number.isInteger(id)) {
    return { error: "Invalid lead.", success: false };
  }

  if (!name || !email) {
    return { error: "Name and email are required.", success: false };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", success: false };
  }

  const { error } = await updateLead(id, { name, email, phone: phone || null });

  if (error) {
    return { error, success: false };
  }

  revalidatePath("/");
  return { error: null, success: true };
}

// Allowed status values. Protects against an invalid value from the form.
const ALLOWED_STATUSES: Lead["status"][] = ["new", "contacted", "lost"];

// Changes the status of a lead from the select in the list. Invalid input is silently ignored.
export async function updateStatusAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));

  if (
    !Number.isInteger(id) ||
    !ALLOWED_STATUSES.includes(status as Lead["status"])
  ) {
    return;
  }

  const { error } = await updateLeadStatus(id, status as Lead["status"]);

  if (error) {
    return;
  }

  revalidatePath("/");
}

// Deletes a lead by id from the form. The confirmation is handled in the browser (window.confirm).
export async function deleteLeadAction(formData: FormData) {
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id)) {
    return;
  }

  const { error } = await deleteLead(id);

  if (error) {
    return;
  }

  revalidatePath("/");
}

// Adds a note to a lead and refreshes the detail page.
export async function addNoteAction(formData: FormData) {
  const leadId = Number(formData.get("leadId"));
  const body = String(formData.get("body") ?? "").trim();

  if (!Number.isInteger(leadId) || !body) {
    return;
  }

  const { error } = await addNote(leadId, body);

  if (error) {
    return;
  }

  revalidatePath(`/leads/${leadId}`);
}

// Loads the lead with its notes and status history, lets the model score it and saves the result.
// Returns an error message for the form when any step fails.
export async function scoreLeadAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const leadId = Number(formData.get("leadId"));

  if (!Number.isInteger(leadId)) {
    return { error: "Invalid lead.", success: false };
  }

  const { lead, error: leadError } = await getLead(leadId);

  if (leadError || !lead) {
    return { error: "Lead could not be loaded.", success: false };
  }

  const { notes } = await getNotes(leadId);
  const { history } = await getStatusHistory(leadId);

  const { result, error: scoreError } = await scoreLead({
    name: lead.name,
    status: lead.status,
    notes,
    history,
  });

  if (scoreError || !result) {
    return { error: scoreError ?? "Scoring failed.", success: false };
  }

  const { error: saveError } = await saveScore(
    leadId,
    result.score,
    result.reason,
    AI_MODEL,
  );

  if (saveError) {
    return { error: saveError, success: false };
  }

  revalidatePath(`/leads/${leadId}`);
  return { error: null, success: true };
}

// Saves the human rating (1 to 10) sent by the form on the detail page.
export async function setHumanScoreAction(formData: FormData) {
  const leadId = Number(formData.get("leadId"));
  const humanScore = Number(formData.get("humanScore"));

  // Reject anything that is not a whole number from 1 to 10.
  if (
    !Number.isInteger(leadId) ||
    !Number.isInteger(humanScore) ||
    humanScore < 1 ||
    humanScore > 10
  ) {
    return;
  }

  const { error } = await setHumanScore(leadId, humanScore);

  if (error) {
    return;
  }

  // Refresh the detail page, and the list page where the agreement is shown.
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/");
}
