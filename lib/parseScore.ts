// Pure parsing logic, kept separate from the Anthropic client so it can be tested.
import type { LeadScore } from "./ai";

// Parses the model's text reply: removes optional ```json fences, parses the JSON
// and validates the values. Returns null if the reply is not valid.
export function parseScore(text: string): LeadScore | null {
  // Remove a leading ```json (or ```) and a trailing ``` if the model added them.
  const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");

  try {
    const data = JSON.parse(cleaned);
    const score = data?.score;
    // Use an empty string when reason is missing or not a string.
    const reason = typeof data?.reason === "string" ? data.reason.trim() : "";

    // The score must be a whole number from 1 to 10, and the reason must not be empty.
    if (!Number.isInteger(score) || score < 1 || score > 10 || !reason) {
      return null;
    }

    return { score, reason };
  } catch {
    // The text was not valid JSON.
    return null;
  }
}
