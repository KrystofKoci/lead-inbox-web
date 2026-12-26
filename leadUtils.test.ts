import { describe, expect, it } from "vitest";
import type { Lead } from "./types";
import {
  countByStatus,
  filterLeads,
  findLeadByEmail,
  findLeadByName,
  formatLead,
  upgradeLeadStatus,
} from "./leadUtils";

// Shared test data, one lead per status.
const leads: Lead[] = [
  {
    id: 1,
    name: "Anna Novak",
    email: "anna@example.com",
    status: "new",
    phone: null,
  },
  {
    id: 2,
    name: "Petr Dvorak",
    email: "petr@firm.cz",
    status: "contacted",
    phone: "123",
  },
  { id: 3, name: "Jana Svobodova", email: "jana@example.com", status: "lost" },
];

describe("leadUtils", () => {
  // The display text is "name (email)".
  it("formats a lead", () => {
    expect(formatLead(leads[0])).toBe("Anna Novak (anna@example.com)");
  });

  // Finds the lead by its exact email, or returns undefined.
  it("finds a lead by email", () => {
    expect(findLeadByEmail(leads, "petr@firm.cz")?.id).toBe(2);
    expect(findLeadByEmail(leads, "nobody@example.com")).toBeUndefined();
  });

  // Names are compared exactly, so the case must match.
  it("finds a lead by exact name", () => {
    expect(findLeadByName(leads, "Jana Svobodova")?.id).toBe(3);
    expect(findLeadByName(leads, "jana svobodova")).toBeUndefined();
  });

  // Counts the leads with one status.
  it("counts leads by status", () => {
    expect(countByStatus(leads, "new")).toBe(1);
    expect(countByStatus(leads, "lost")).toBe(1);
  });

  // The function returns a new array and leaves the original untouched.
  it("changes a status without mutating the original array", () => {
    const result = upgradeLeadStatus(leads, "anna@example.com", "contacted");

    expect(result[0].status).toBe("contacted");
    expect(leads[0].status).toBe("new");
  });

  // Search ignores case and matches both name and email.
  it("filters by name or email, ignoring case", () => {
    expect(filterLeads(leads, "EXAMPLE").map((l) => l.id)).toEqual([1, 3]);
    expect(filterLeads(leads, "petr").map((l) => l.id)).toEqual([2]);
  });

  // The status filter narrows the search results.
  it("combines the search text with a status filter", () => {
    expect(filterLeads(leads, "example", "lost").map((l) => l.id)).toEqual([3]);
  });

  // An empty search text matches every lead.
  it("returns all leads for an empty query", () => {
    expect(filterLeads(leads, "")).toHaveLength(3);
  });
});
