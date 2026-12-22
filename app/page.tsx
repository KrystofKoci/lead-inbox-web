import LeadList from "./LeadList";
import { getLeads } from "../lib/leads";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const leads = await getLeads();

  return (
    <div>
      <h1>Welcome to the Lead Management System</h1>
      <LeadList leads={leads} />
    </div>
  );
}
