"use server";

import { revalidatePath } from "next/cache";
import { addLead, updateLeadStatus } from "../lib/leads";
import type { Lead } from "../types";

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

  const { error } = await addLead({ name, email, phone: phone || undefined });

  if (error) {
    return { error, success: false };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", success: false };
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
