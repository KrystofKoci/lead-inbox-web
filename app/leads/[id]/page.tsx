import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getLatestScore,
  getLead,
  getNotes,
  getStatusHistory,
} from "../../../lib/leads";
import {
  addNoteAction,
  scoreLeadAction,
  setHumanScoreAction,
} from "../../actions";

// Lead detail: data, AI score, notes and status history.
// The lead id comes from the URL, because the folder is named [id] (dynamic route).
export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // In Next.js 16 params is a Promise, so we must await it.
  const { id } = await params;
  const leadId = Number(id);

  if (!Number.isInteger(leadId)) {
    notFound();
  }

  const { lead, error } = await getLead(leadId);

  if (error) {
    return <p>{error}</p>;
  }

  // The lead does not exist or the user has no access to it, so the 404 page is shown.
  if (!lead) {
    notFound();
  }

  const { notes } = await getNotes(leadId);
  const { history } = await getStatusHistory(leadId);
  const { score } = await getLatestScore(leadId);

  return (
    <div>
      <p>
        <Link href="/">← Back</Link>
      </p>

      <h1>{lead.name}</h1>
      <p>
        {lead.email}
        {lead.phone && ` - ${lead.phone}`} - {lead.status}
      </p>

      {/* Latest AI score of the lead and the button to score it again. */}
      <h2>AI score</h2>
      {score ? (
        <p>
          {score.ai_score}/10 - {score.ai_reason}
        </p>
      ) : (
        <p>Not scored yet.</p>
      )}
      <form action={scoreLeadAction}>
        <input type="hidden" name="leadId" value={lead.id} />
        <button type="submit">Score lead</button>
      </form>
      {/* Your own rating of the AI score. Only shown when a score exists. */}
      {score && (
        <form
          // The key changes when the stored rating changes, so the input
          // is rebuilt with the new value after saving.
          key={`${score.id}-${score.human_score}`}
          action={setHumanScoreAction}
        >
          <input type="hidden" name="leadId" value={lead.id} />
          <input
            type="number"
            name="humanScore"
            min={1}
            max={10}
            step={1}
            defaultValue={score.human_score ?? ""}
            required
          />
          <button type="submit">Save</button>
        </form>
      )}

      <h2>Notes</h2>
      <form action={addNoteAction}>
        <input type="hidden" name="leadId" value={lead.id} />
        <textarea name="body" placeholder="Write a note" required />
        <button type="submit">Add note</button>
      </form>
      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            {note.body}{" "}
            <small>{new Date(note.created_at).toLocaleString()}</small>
          </li>
        ))}
      </ul>

      <h2>Status history</h2>
      <ul>
        {history.map((item) => (
          <li key={item.id}>
            {item.old_status} → {item.new_status}{" "}
            <small>{new Date(item.changed_at).toLocaleString()}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
