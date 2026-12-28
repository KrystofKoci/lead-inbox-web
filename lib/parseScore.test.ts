import { describe, expect, it } from "vitest";
import { parseScore } from "./parseScore";

describe("parseScore", () => {
  it("reads a valid JSON reply", () => {
    expect(parseScore('{"score": 7, "reason": "Clear need"}')).toEqual({
      score: 7,
      reason: "Clear need",
    });
  });

  it("removes a ```json code fence", () => {
    const text = '```json\n{"score": 4, "reason": "Unclear budget"}\n```';
    expect(parseScore(text)).toEqual({ score: 4, reason: "Unclear budget" });
  });

  it("trims spaces around the reason", () => {
    expect(parseScore('{"score": 5, "reason": "  Maybe  "}')).toEqual({
      score: 5,
      reason: "Maybe",
    });
  });

  it.each([1, 10])("accepts the boundary score %s", (score) => {
    expect(parseScore(JSON.stringify({ score, reason: "x" }))).toEqual({
      score,
      reason: "x",
    });
  });

  it.each([0, 11, 7.5, "7", null])("rejects score %s", (score) => {
    expect(parseScore(JSON.stringify({ score, reason: "x" }))).toBeNull();
  });

  it("rejects an empty reason", () => {
    expect(parseScore('{"score": 6, "reason": "   "}')).toBeNull();
  });

  it("rejects text that is not JSON", () => {
    expect(parseScore("Sorry, I cannot help.")).toBeNull();
  });
});
