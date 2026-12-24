"use client";

import { useActionState } from "react";
import { addLeadAction } from "../app/actions";

export default function AddLeadForm() {
  const [state, formAction, pending] = useActionState(addLeadAction, null);

  return (
    <form action={formAction}>
      <input type="text" name="name" placeholder="Name" required />
      <input type="email" name="email" placeholder=" E-mail" required />
      <input type="text" name="phone" placeholder="Phone number" />
      <button type="submit" disabled={pending}>
        {pending ? "Adding..." : "Add lead"}
      </button>
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
