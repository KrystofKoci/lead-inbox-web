import LeadList from "./LeadList";
import { getLeads } from "../lib/leads";
import AddLeadForm from "../components/addLeadForms";
import { signOutAction } from "./login/actions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { leads, error } = await getLeads();

  if (error) {
    return (
      <div>
        <h1>Error fetching leads</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <form action={signOutAction}>
        <button type="submit">Sign out</button>
      </form>
      <AddLeadForm />
      <h1>Welcome to the Lead Management System</h1>
      <LeadList leads={leads} />
    </div>
  );
}
