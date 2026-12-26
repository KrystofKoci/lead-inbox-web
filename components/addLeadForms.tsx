"use client";

import { useActionState, useEffect, useState } from "react";
import { addLeadAction } from "../app/actions";

// Form for adding a lead. The field values are controlled (useState),
// so they stay filled in after an error and are cleared only after a successful add.
export default function AddLeadForm() {
  const [state, formAction, pending] = useActionState(addLeadAction, null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Clears the form fields after a successful add.
  useEffect(() => {
    if (state?.success) {
      setName("");
      setEmail("");
      setPhone("");
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input
        type="text"
        name="name"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        type="email"
        name="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        pattern="[^ @]+@[^ @]+\.[^ @]+"
        title="Enter a valid email address."
        required
      />
      <input
        type="text"
        name="phone"
        placeholder="Phone number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" disabled={pending}>
        {pending ? "Adding..." : "Add lead"}
      </button>
      {state?.success && <span> Lead added</span>}
      {state?.error && <p>{state.error}</p>}
    </form>
  );
}
