"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updateLeadAction } from "../app/actions";
import type { Lead } from "../types";

export default function EditLeadForm({
  lead,
  onDone,
}: {
  lead: Lead;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateLeadAction, null);
  const [name, setName] = useState(lead.name);
  const [email, setEmail] = useState(lead.email);
  const [phone, setPhone] = useState(lead.phone ?? "");
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.success) {
      onDone();
    }
  }, [state, onDone]);

  useEffect(() => {
    const input = emailRef.current;
    if (!input) return;

    if (state?.error) {
      input.setCustomValidity(state.error);
      input.reportValidity();
    } else {
      input.setCustomValidity("");
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={lead.id} />
      <input
        type="text"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        ref={emailRef}
        type="email"
        name="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          e.target.setCustomValidity("");
        }}
        pattern="[^ @]+@[^ @]+\.[^ @]+"
        title="Enter a valid email address."
        required
      />
      <input
        type="text"
        name="phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save"}
      </button>
      <button type="button" onClick={onDone}>
        Cancel
      </button>
    </form>
  );
}
