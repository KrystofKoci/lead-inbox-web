# Lead Inbox

A small lead management app with AI lead scoring that is checked against human ratings. Built with Next.js, TypeScript and Supabase.

Each signed-in user manages their own leads: add, edit, delete, filter, change status, keep notes, and ask the model for a score from 1 to 10 with a short reason.

**Live demo:** TODO add your Vercel URL

![Lead detail with AI score, notes and status history](docs/lead-detail.png)

## How well the AI scoring works

I rated the leads myself and compared my ratings with the model's.

| Leads rated by both | Within ±1 point | Agreement |
| ------------------- | --------------- | --------- |
| 35                  | 32              | 91 %      |

How the measurement was done:

- The model (`claude-haiku-5-5`) gets the lead's name, current status, the five latest notes and the five latest status changes. It returns a score and a one-sentence reason as JSON.
- I wrote my own score for each lead before looking at the model's score.
- A pair counts as agreement when the two scores differ by at most 1 point.
- The data is sample data, not real customers. The 30 fictional leads are in `supabase/seed/sample_leads.sql`, so the measurement can be repeated.

Where the model and I disagreed:

- Leads with no notes and no status changes. The model has nothing to judge, says so in the reason, and gives 5. I rated these lower. A score without evidence looks the same as a real "average" score, which is misleading. TODO add your scores for these leads.
- TODO describe the third case in one line.

What I changed after the first run: at first the model saw only the name and the status, so the score had almost nothing behind it. It now also gets the notes and the status history, and the prompt tells it to say when information is missing.

## Features

- Sign in with email and password (Supabase Auth)
- Each user sees only their own data, enforced by Postgres Row Level Security
- Lead list with search by name or email and a status filter (`new`, `contacted`, `lost`)
- Add and edit leads with server-side validation and clear error messages
- Duplicate email detection per user
- Delete a lead after confirmation
- Lead detail with notes and an automatic status change history
- AI score from 1 to 10 with a short reason, saved per lead
- Human score next to the AI score, and the agreement rate on the list page
- A visible error message when scoring fails

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router, Server Components, Server Actions)
- TypeScript, React 19
- [Supabase](https://supabase.com/): PostgreSQL, Auth, Row Level Security
- [Anthropic API](https://docs.claude.com/) for lead scoring
- [Vitest](https://vitest.dev/) for unit tests, ESLint
- GitHub Actions for CI, Vercel for hosting

## Architecture notes

- `proxy.ts` refreshes the Supabase session and redirects anonymous users to `/login`.
- All data access uses a server-side Supabase client that reads the session from cookies. Row Level Security decides which rows a user can read or change, so a bug in the app code cannot leak another user's leads.
- Mutations are Server Actions. They validate input on the server and call `revalidatePath` to refresh the page.
- Status changes are written by a Postgres trigger, so the history cannot be skipped by application code.
- The AI code is split into three parts so that most of it can be tested without calling the API:
  - `lib/leadPrompt.ts` builds the text sent to the model (pure function, tested),
  - `lib/parseScore.ts` validates the model's reply (pure function, tested),
  - `lib/ai.ts` is the thin wrapper that calls the Anthropic API.
- Lead data is passed to the model as data. The system prompt tells the model not to treat it as instructions, and the reply is accepted only if it is valid JSON with a whole number from 1 to 10.
- The schema, policies and trigger are in `supabase/migrations/`.

## Getting started

### Prerequisites

- Node.js 22
- A Supabase project
- An Anthropic API key

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
ANTHROPIC_API_KEY=your-anthropic-key
```

Use only the base project URL, without `/rest/v1`. Never commit `.env.local`.

### 3. Set up the database

In the Supabase SQL Editor, run the files from `supabase/migrations/` in order. They create the tables for leads, notes, status history and scores, the Row Level Security policies, and the status change trigger.

### 4. Create a user

In Supabase, go to **Authentication → Users → Add user** and create an account with an email and password. There is no public sign-up page.

### 5. Optional: load the sample leads

Open `supabase/seed/sample_leads.sql`, put your sign-in email in the `owner_email` line, and run the script once in the SQL Editor. It adds 30 fictional leads with notes and status changes.

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in.

## Scripts

| Command         | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Start the development server        |
| `npm run build` | Create a production build           |
| `npm run start` | Run the production build            |
| `npm test`      | Run the unit tests                  |
| `npm run lint`  | Check the code with ESLint          |

CI runs lint, tests and a production build on every push to `main` and on every pull request.

## Project structure

```
app/
  page.tsx               Lead list and agreement rate (protected)
  LeadList.tsx           Search, filter, status change, edit and delete
  actions.ts             Server Actions (leads, notes, scoring)
  login/                 Sign-in page and sign-out action
  leads/[id]/page.tsx    Lead detail: score, notes and status history
components/              Forms (add lead, edit lead, score lead)
lib/
  leads.ts               Data access functions
  ai.ts                  Anthropic API wrapper
  leadPrompt.ts          Builds the prompt for the model
  parseScore.ts          Validates the model's reply
  supabase-server.ts     Server-side Supabase client
proxy.ts                 Session refresh and route protection
supabase/migrations/     Database schema, policies and trigger
supabase/seed/           Sample leads for the measurement
```

## Known limits

- The agreement was measured by one person on sample data. It shows that the scoring is consistent with my judgement on these leads, not that it predicts real sales.
- A lead with no notes still gets a score of 5. A better behaviour would be to refuse to score until there is something to judge.
- Scoring is started by hand, one lead at a time.

## Roadmap

- Repeat the measurement on real leads from my own outreach
- First-message drafts that need human approval before sending
- Scenario tests for the main user flows
