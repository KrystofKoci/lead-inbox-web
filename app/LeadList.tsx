"use client";

import { useCallback, useState } from "react";
import type { Lead } from "../types";
import { filterLeads } from "../leadUtils";
import { updateStatusAction, deleteLeadAction } from "./actions";
import EditLeadForm from "../components/editLeadForm";
import Link from "next/link";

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
  const [editingId, setEditingId] = useState<number | null>(null);
  const stopEditing = useCallback(() => setEditingId(null), []);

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
            {editingId === lead.id ? (
              <EditLeadForm lead={lead} onDone={stopEditing} />
            ) : (
              <>
                <Link href={`/leads/${lead.id}`}>{lead.name}</Link> -{" "}
                {lead.email}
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
                </form>{" "}
                <button type="button" onClick={() => setEditingId(lead.id)}>
                  Edit
                </button>{" "}
                <form
                  action={deleteLeadAction}
                  style={{ display: "inline" }}
                  onSubmit={(e) => {
                    if (!window.confirm("Opravdu smazat tento lead?")) {
                      e.preventDefault();
                    }
                  }}
                >
                  <input type="hidden" name="id" value={lead.id} />
                  <button type="submit">Delete</button>
                </form>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
