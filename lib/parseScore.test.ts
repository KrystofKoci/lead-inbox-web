import { describe, expect, it } from "vitest";
import { parseScore } from "./parseScore";

describe("parseScore", () => {
  // A normal JSON reply should be read as it is.
  it("reads a valid JSON reply", () => {
    expect(parseScore('{"score": 7, "reason": "Clear need"}')).toEqual({
      score: 7,
      reason: "Clear need",
    });
  });

  // The model sometimes wraps the JSON in a markdown code fence.
  it("removes a ```json code fence", () => {
    const text = '```json\n{"score": 4, "reason": "Unclear budget"}\n```';
    expect(parseScore(text)).toEqual({ score: 4, reason: "Unclear budget" });
  });

  // Extra spaces around the reason are removed.
  it("trims spaces around the reason", () => {
    expect(parseScore('{"score": 5, "reason": "  Maybe  "}')).toEqual({
      score: 5,
      reason: "Maybe",
    });
  });

  // Scores outside 1 to 10, decimals, strings and null are all invalid.
  it.each([0, 11, 7.5, "7", null])("rejects score %s", (score) => {
    expect(parseScore(JSON.stringify({ score, reason: "x" }))).toBeNull();
  });

  // A reason that is only spaces counts as empty.
  it("rejects an empty reason", () => {
    expect(parseScore('{"score": 6, "reason": "   "}')).toBeNull();
  });

  // Plain text that is not JSON must not crash the app.
  it("rejects text that is not JSON", () => {
    expect(parseScore("Sorry, I cannot help.")).toBeNull();
  });
});
