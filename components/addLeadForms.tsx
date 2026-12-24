"use client";

import { useActionState, useEffect, useRef } from "react";
import { addLeadAction } from "../app/actions";

export default function AddLeadForm() {
  const [state, formAction, pending] = useActionState(addLeadAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction}>
      <input type="text" name="name" placeholder="Name" required />
      <input type="email" name="email" placeholder="E-mail" required />
      <input type="text" name="phone" placeholder="Phone number" />
      <button type="submit" disabled={pending}>
        {pending ? "Adding..." : "Add lead"}
      </button>
      {state?.success && <span> Lead added</span>}
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
