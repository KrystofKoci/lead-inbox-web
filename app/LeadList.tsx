"use client";
import type { Lead } from "../types";
import { filterLeads } from "../leadUtils";
import { useState } from "react";

export default function LeadList({ leads }: { leads: Lead[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Lead["status"] | "all">(
    "all",
  );

  const filteredLeads = filterLeads(
    leads,
    query,
    statusFilter === "all" ? undefined : statusFilter,
  );

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search leads by name or email"
      />
      <select
        value={statusFilter}
        onChange={(e) =>
          setStatusFilter(e.target.value as Lead["status"] | "all")
        }
      >
        <option value="all">All</option>
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="lost">Lost</option>
      </select>
      <ul>
        {filteredLeads.map((lead) => (
          <li key={lead.email}>
            {lead.name} - {lead.email}
            {lead.phone && ` - ${lead.phone}`} - {lead.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
