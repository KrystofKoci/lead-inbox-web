# Lead Inbox Web

A small lead management app built with Next.js and Supabase. Each signed-in user manages their own leads: add, edit, delete, filter, change status, and keep notes with a status history.

Live demo: _add your Vercel URL here_

## Features

- Sign in with email and password (Supabase Auth)
- Per-user data isolation with Postgres Row Level Security (RLS)
- List leads sorted by status (`new`, `contacted`, `lost`)
- Search by name or email and filter by status
- Add a lead with server-side validation and clear error messages
- Edit lead details, with duplicate-email detection
- Delete a lead after confirmation
- Change status directly from the list
- Lead detail page with notes and an automatic status change history
- AI lead scoring (1–10) with a short reason, saved per lead
- Your own human score next to the AI score
- Agreement between AI and human scores (share within ±1 point)

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router, Server Components, Server Actions)
- TypeScript
- [Supabase](https://supabase.com/) (PostgreSQL, Auth, RLS)
- `@supabase/ssr` for cookie-based sessions
- Deployed on Vercel

## Architecture notes

- `proxy.ts` / `middleware.ts` refreshes the Supabase session and redirects anonymous users to `/login`.
- Data access goes through a server-side Supabase client that reads the user's session from cookies, so RLS policies decide which rows each user can read or change.
- Mutations run as Server Actions that validate input on the server and then call `revalidatePath` to refresh the list.
- Status changes are recorded by a Postgres trigger (`leads_status_history`), so the history cannot be skipped by the application code.
- The database schema, policies and trigger are stored in `supabase/migrations/`.

## Getting started

### Prerequisites

- Node.js 20 or newer
- A Supabase project

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Use only the base project URL, without `/rest/v1`. Never commit `.env.local`.

### 3. Set up the database

In the Supabase SQL Editor, run the SQL from `supabase/migrations/` in order. It creates the `leads`, `lead_notes` and `lead_status_history` tables, the RLS policies, and the status change trigger.

### 4. Create a user

In Supabase, go to **Authentication → Users → Add user** and create an account with an email and password. There is no public sign-up page.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in.

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm run start` | Run the production build     |

## Project structure

```
app/
  page.tsx               Lead list (protected)
  LeadList.tsx           Search, filter, status change, edit and delete
  actions.ts             Server Actions (add, edit, delete, status, notes)
  login/                 Sign-in page and sign-out action
  leads/[id]/page.tsx    Lead detail with notes and status history
components/              Forms (add lead, edit lead)
lib/                     Supabase clients and data access functions
middleware.ts            Session refresh and route protection
supabase/migrations/     Database schema, policies and trigger
```

## Roadmap

- Scenario tests for the main user flows
- First-message drafts that need human approval
- Continuous integration with GitHub Actions
