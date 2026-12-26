"use client";

import { useActionState } from "react";
import { signInAction } from "./actions";

// Sign-in page. The form sends its data to signInAction
// and shows the "Signing in..." state while submitting.
export default function LoginPage() {
  const [state, formAction, pending] = useActionState(signInAction, null);

  return (
    <form action={formAction}>
      <input type="email" name="email" placeholder="E-mail" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
