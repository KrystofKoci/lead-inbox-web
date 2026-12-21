import type { Lead } from "./types";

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
