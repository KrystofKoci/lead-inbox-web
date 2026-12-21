export type Lead = {
  name: string;
  email: string;
  status: "new" | "contacted" | "lost";
  phone?: string;
};
export default function HomePage() {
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

  return (
    <div>
      <h1>Welcome to the Lead Management System</h1>
      <ul>
        {leads.map((lead) => (
          <li key={lead.email}>
            {lead.name} - {lead.email} - {lead.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
