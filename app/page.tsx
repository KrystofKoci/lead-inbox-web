"use client";

import { useState } from "react";
import type { Lead } from "../types";

export default function HomePage() {
  const [query, setQuery] = useState("");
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
    return (
      lead.name.toLowerCase().includes(searchText) ||
      lead.email.toLowerCase().includes(searchText)
    );
  });

  return (
    <div>
      <h1>Welcome to the Lead Management System</h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search leads by name or email"
      />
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
