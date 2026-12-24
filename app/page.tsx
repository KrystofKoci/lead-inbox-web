import LeadList from "./LeadList";
import { getLeads } from "../lib/leads";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { leads, error } = await getLeads();

  if (error) {
    console.error("Error fetching leads:", error);
    return (
      <div>
        <h1>Error fetching leads</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Welcome to the Lead Management System</h1>
      <LeadList leads={leads} />
    </div>
  );
}
