"use server";

import { revalidatePath } from "next/cache";
import {
  addLead,
  addNote,
  deleteLead,
  getLead,
  saveScore,
  updateLead,
  updateLeadStatus,
} from "../lib/leads";
import type { Lead } from "../types";
import { AI_MODEL, scoreLead } from "../lib/ai";

type ActionState = { error: string | null; success: boolean } | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

const ALLOWED_STATUSES: Lead["status"][] = ["new", "contacted", "lost"];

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

export async function scoreLeadAction(formData: FormData) {
  const leadId = Number(formData.get("leadId"));

  if (!Number.isInteger(leadId)) {
    return;
  }

  const { lead, error: leadError } = await getLead(leadId);

  if (leadError || !lead) {
    return;
  }

  const { result, error: scoreError } = await scoreLead({
    name: lead.name,
    status: lead.status,
  });

  if (scoreError || !result) {
    return;
  }

  const { error: saveError } = await saveScore(
    leadId,
    result.score,
    result.reason,
    AI_MODEL,
  );

  if (saveError) {
    return;
  }

  revalidatePath(`/leads/${leadId}`);
}
