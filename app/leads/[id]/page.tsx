import Link from "next/link";
import { notFound } from "next/navigation";
import { getLead, getNotes, getStatusHistory } from "../../../lib/leads";
import { getLatestScore } from "../../../lib/leads";
import { addNoteAction, scoreLeadAction } from "../../actions";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const leadId = Number(id);

  if (!Number.isInteger(leadId)) {
    notFound();
  }

  const { lead, error } = await getLead(leadId);

  if (error) {
    return <p>{error}</p>;
  }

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
