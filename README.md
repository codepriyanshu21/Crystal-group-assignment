# Crystal Group check-ins

A responsive monthly performance check-in prototype for a 20-person team. It includes a hardcoded manager/employee demo login, a manager review dashboard, an employee feedback timeline, Supabase persistence, and optional Gemini team insights. The UI is styled with Tailwind CSS 4 utilities.

## Run locally

```sh
npm install
npm run dev
```

Without environment variables, the app uses seeded demo reviews stored in browser `localStorage`.

### Demo accounts

- Manager: `manager@crystalgroup.team` / `crystal2026`
- Any team member: choose a profile / `welcome2026`

The login is intentionally hardcoded for prototyping and is not authentication. The selected demo account is saved in browser local storage so a refresh keeps the current role; logging out clears it.

### Role routes

- `/manager` — manager login and dashboard
- `/team` — team member login and personal check-in timeline
- `/` — login screen with both role options

Vercel rewrites these paths to the single-page app entry point so direct links and refreshes work.

## Supabase setup

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The legacy `anon` key is also supported via `VITE_SUPABASE_ANON_KEY`.
4. Restart the Vite dev server.

The table stores one row per employee and review month. Saving another review for the same employee/month updates that row.

**Demo security warning:** The included SQL policies allow anyone with the public anon key to read and write all reviews. This is only suitable for a throwaway demo with fictional data. Do not use real employee information or deploy this configuration. A real team deployment needs Supabase Auth, manager/employee identity enforcement, and restrictive row-level security.

## Gemini team insights

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Set `VITE_GEMINI_API_KEY` in `.env` (the default model is `gemini-3.6-flash`).
3. Restart the dev server and select **Generate team insight** on the manager dashboard.

Gemini receives team-level score averages and check-in counts—not employee names or written feedback. The feature requires at least five check-ins in the current month, and includes the previous month only when it also has at least five check-ins. The free Gemini tier has usage limits and may vary by model/account.

**Demo security warning:** A `VITE_` API key is included in client-side code and is visible to users of the deployed app. Use a server-side proxy or Supabase Edge Function with secrets for production, and review Google AI Studio’s data-use terms before sending workplace data.

## Project layout

- `src/components/` — Login, workspace shell, role dashboards, and reusable UI elements.
- `src/data/team.js` — Demo team accounts and local sample reviews.
- `src/services/reviews.js` — Supabase REST persistence with a local demo fallback.
- `src/services/gemini.js` — Gemini team-level insight generation.
- `supabase/schema.sql` — Demo table and policies.
