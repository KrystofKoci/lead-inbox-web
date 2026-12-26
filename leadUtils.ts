import type { Lead } from "./types";

// Returns a "name (email)" text for display.
export function formatLead(lead: Lead): string {
  return `${lead.name} (${lead.email})`;
}

// Finds the first lead with the same email. Returns undefined if nothing matches.
export function findLeadByEmail(
  leads: Lead[],
  email: string,
): Lead | undefined {
  return leads.find((lead) => lead.email === email);
}
// Counts how many leads have the given status.
export function countByStatus(leads: Lead[], status: Lead["status"]): number {
  const matching = leads.filter((lead) => lead.status === status);
  return matching.length;
}

// Finds the first lead with the same name. Returns undefined if nothing matches.
export function findLeadByName(leads: Lead[], name: string): Lead | undefined {
  return leads.find((lead) => lead.name === name);
}

// Returns a new array in which the lead with the given email has a changed status.
// The original array is not changed (the function does not mutate it).
export function upgradeLeadStatus(
  leads: Lead[],
  email: string,
  newStatus: Lead["status"],
): Lead[] {
  return leads.map((lead) => {
    if (lead.email === email) {
      return { ...lead, status: newStatus };
    }
    return lead;
  });
}

// Returns the leads whose name or email contains the search text (case-insensitive),
// and, if a status is given, only the leads with that status.
export function filterLeads(
  leads: Lead[],
  query: string,
  status?: Lead["status"],
): Lead[] {
  const normalizedQuery = query.toLowerCase();

  return leads.filter((lead) => {
    const matchesQuery =
      lead.name.toLowerCase().includes(normalizedQuery) ||
      lead.email.toLowerCase().includes(normalizedQuery);

    const matchesStatus = status ? lead.status === status : true;
    return matchesQuery && matchesStatus;
  });
}

