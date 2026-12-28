"use client";

import { useActionState } from "react";
import { scoreLeadAction } from "../app/actions";

// Button that asks the AI to score a lead. Shows a message when scoring fails.
export default function ScoreLeadForm({ leadId }: { leadId: number }) {
  const [state, formAction, pending] = useActionState(scoreLeadAction, null);

  return (
    <form action={formAction}>
      <input type="hidden" name="leadId" value={leadId} />
      <button type="submit" disabled={pending}>
        {pending ? "Scoring..." : "Score lead"}
      </button>
      {state?.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
