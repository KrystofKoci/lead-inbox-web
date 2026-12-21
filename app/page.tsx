"use client";

import { useState } from "react";
import type { Lead } from "../types";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Lead["status"] | "all">(
    "all",
  );

  const leads: Lead[] = [
    {
      name: "Jana Novakova",
      email: "jana.novakova@example.com",
      status: "new",
    },
    {
      name: "Peter Dvorak",
      email: "peter.dvorak@example.com",
      status: "contacted",
    },
    { name: "Eva Mala", email: "eva@example.com", status: "new" },
  ];

  const filteredLeads = leads.filter((lead) => {
    const searchText = query.toLowerCase();
    const matchesQuery =
      lead.name.toLowerCase().includes(searchText) ||
      lead.email.toLowerCase().includes(searchText);
    const matchesStatus =
      statusFilter === "all" || lead.status === statusFilter;

    return matchesQuery && matchesStatus;
  });

  return (
    <div>
      <h1>Welcome to the Lead Management System</h1>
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
            {lead.name} - {lead.email} - {lead.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
