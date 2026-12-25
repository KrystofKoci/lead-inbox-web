"use client";

import { useState } from "react";
import type { Lead } from "../types";
import { filterLeads } from "../leadUtils";
import { updateStatusAction } from "./actions";

const STATUS_ORDER: Record<Lead["status"], number> = {
  new: 0,
  contacted: 1,
  lost: 2,
};

export default function LeadList({ leads }: { leads: Lead[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Lead["status"] | "all">(
    "all",
  );
  const sortedLeads = [...leads].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
  );
  const filteredLeads = filterLeads(
    sortedLeads,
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
          <li key={lead.id}>
            {lead.name} - {lead.email}
            {lead.phone && ` - ${lead.phone}`} -{" "}
            <form
              key={`${lead.id}-${lead.status}`}
              action={updateStatusAction}
              style={{ display: "inline" }}
            >
              <input type="hidden" name="id" value={lead.id} />
              <select
                name="status"
                defaultValue={lead.status}
                onChange={(e) => e.currentTarget.form?.requestSubmit()}
              >
                <option value="new">new</option>
                <option value="contacted">contacted</option>
                <option value="lost">lost</option>
              </select>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
