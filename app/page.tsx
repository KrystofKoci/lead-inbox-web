import LeadList from "./LeadList";
import { getLeads, getAgreement } from "../lib/leads";
import AddLeadForm from "../components/addLeadForms";
import { signOutAction } from "./login/actions";

// Forces dynamic rendering: the page must not be cached, the data must always be current.
export const dynamic = "force-dynamic";

// Main page: loads the leads of the signed-in user and renders the sign-out button,
// the add form and the list. If loading fails, it shows an error message.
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
  // Share of rated scores where the AI and your rating differ by at most 1.
  const { agreed, total } = await getAgreement();
  const percent = total > 0 ? Math.round((agreed / total) * 100) : null;

  return (
    <div>
      <form action={signOutAction}>
        <button type="submit">Sign out</button>
      </form>
      <AddLeadForm />
      <h1>Welcome to the Lead Management System</h1>
      {/* Agreement between the AI score and your rating. */}
      <p>
        AI agreement:{" "}
        {percent === null
          ? "no rated scores yet"
          : `${percent}% (${agreed} of ${total} within ±1 point)`}
      </p>
      <LeadList leads={leads} />
    </div>
  );
}
