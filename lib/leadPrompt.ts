// Pure function that builds the text sent to the model, kept separate
// from the Anthropic client so it can be tested.

// What the model gets to know about a lead.
export type LeadContext = {
  name: string;
  status: string;
  notes: { body: string; created_at: string }[];
  history: { old_status: string; new_status: string; changed_at: string }[];
};

// Limits that keep the prompt short and the cost predictable.
const MAX_NOTES = 5;
const MAX_NOTE_LENGTH = 500;
const MAX_HISTORY = 5;

// Turns a timestamp into a date only (2026-12-28), which is enough for the model.
const day = (iso: string) => iso.slice(0, 10);

// Builds the user message: name, status, the latest notes and status changes.
export function buildLeadPrompt(lead: LeadContext): string {
  const notes = lead.notes
    .slice(0, MAX_NOTES)
    .map(
      (n) =>
        `- ${day(n.created_at)}: ${n.body.trim().slice(0, MAX_NOTE_LENGTH)}`,
    );

  const history = lead.history
    .slice(0, MAX_HISTORY)
    .map((h) => `- ${day(h.changed_at)}: ${h.old_status} -> ${h.new_status}`);

  return [
    `Lead name: ${lead.name}`,
    `Current status: ${lead.status}`,
    "Notes (newest first):",
    notes.length ? notes.join("\n") : "- none",
    "Status changes (newest first):",
    history.length ? history.join("\n") : "- none",
  ].join("\n");
}
