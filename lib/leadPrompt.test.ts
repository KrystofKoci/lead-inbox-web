import { describe, expect, it } from "vitest";
import { buildLeadPrompt } from "./leadPrompt";

const base = { name: "Jana Nova", status: "contacted", notes: [], history: [] };

describe("buildLeadPrompt", () => {
  it("says 'none' when there are no notes or status changes", () => {
    const text = buildLeadPrompt(base);
    expect(text).toContain("Lead name: Jana Nova");
    expect(text).toContain("Notes (newest first):\n- none");
    expect(text).toContain("Status changes (newest first):\n- none");
  });

  it("includes notes and status changes with dates", () => {
    const text = buildLeadPrompt({
      ...base,
      notes: [{ body: " Wants a quote ", created_at: "2026-12-27T10:00:00Z" }],
      history: [
        {
          old_status: "new",
          new_status: "contacted",
          changed_at: "2026-12-26T09:00:00Z",
        },
      ],
    });
    expect(text).toContain("- 2026-12-27: Wants a quote");
    expect(text).toContain("- 2026-12-26: new -> contacted");
  });

  it("keeps only the 5 latest notes and shortens long ones", () => {
    const notes = Array.from({ length: 8 }, (_, i) => ({
      body: `note ${i} ` + "x".repeat(600),
      created_at: "2026-12-20T00:00:00Z",
    }));
    const text = buildLeadPrompt({ ...base, notes });
    expect(text).toContain("note 4");
    expect(text).not.toContain("note 5");
    expect(text).not.toContain("x".repeat(501));
  });
});
