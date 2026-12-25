"use client";

import { useActionState } from "react";
import { signInAction } from "./actions";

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
