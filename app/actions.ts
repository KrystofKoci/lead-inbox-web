"use server";

import { revalidatePath } from "next/cache";
import { addLead } from "../lib/leads";

export async function addLeadAction(
  _prevState: { error: string | null } | null,
  formData: FormData,
) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!name || !email) {
    return { error: "Name and email are required.", success: false };
  }

  const { error } = await addLead({
    name,
    email,
    phone: phone || undefined,
  });

  if (error) {
    return { error };
  }

  revalidatePath("/");
  return { error: null, success: true };
}
