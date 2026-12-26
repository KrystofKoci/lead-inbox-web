"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase-server";

// State of the sign-in form: an error message, or null.
type SignInState = { error: string | null } | null;

// Signs the user in with email and password. On success it redirects to /, on failure it returns a message.
export async function signInAction(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Invalid email or password." };
  }

  redirect("/");
}

// Signs the user out (removes the session cookies) and redirects to the sign-in page.
export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}