# Crystal Group Check-ins

A responsive prototype for monthly performance check-ins for a 20-person team. Managers score teammates across Output Quality, Attendance, and Teamwork and add written feedback. Team members can review their score history and feedback in a timeline.

## Features

- **Manager:** Search the team, select a review month, rate each area from 1–5, and save a comment. A teammate can have one review per month; saving again updates that review.
- **Team member:** Choose a demo profile and view its reviews, scores, and manager feedback.
- **Role routes:** `/manager` opens the manager flow, `/team` opens the team-member flow, and `/` shows role selection. The selected demo account survives refresh in browser local storage. Logging out clears the session and returns to `/`.
- **Team pulse:** Gemini identifies team-level score patterns and suggests coaching actions.
- **Responsive UI:** React components styled with Tailwind CSS 4.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Create `.env` from `.env.example` if you do not already have one. If `.env` already exists, add or update values there rather than replacing it. The `.env` file is ignored by Git; do not commit or share it.

### Demo accounts

- Manager: `manager@crystalgroup.team` / `crystal2026`
- Team member: choose any profile / `welcome2026`

These are hardcoded prototype accounts, not real authentication. The app stores only the selected account ID in local storage to restore the demo session after refresh.

## Supabase persistence

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL Editor.
2. Set these variables in `.env`:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

3. Restart the Vite server.

Both Supabase variables must be present. If both are omitted, the app uses seeded demo reviews in this browser’s local storage; this data is not shared across browsers or devices. The app currently reads `VITE_SUPABASE_PUBLISHABLE_KEY`.

**Demo-only security:** The included SQL policies allow anonymous users to read and write all reviews. Use fictional data only. Before handling real employee data, add Supabase Auth, enforce manager/team-member roles, and replace the demo policies with restrictive row-level security.

## Gemini team insights

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Add the key and model to `.env`:

   ```env
   VITE_GEMINI_API_KEY=your-gemini-api-key
   VITE_GEMINI_MODEL=gemini-3.8-flash
   ```

3. Restart Vite, sign in as the manager, and select **Generate team insight**. At least five current-month reviews are required. The previous month is compared only if it also has at least five reviews.

Gemini receives the month, check-in counts, and score averages—not employee names or written comments. It returns brief team-level patterns and coaching suggestions. Free-tier availability and usage limits depend on the Google AI Studio project; see the [Gemini model documentation](https://aistudio.google.com/docs/models/gemini-3.8-flash).

**Key warning:** `VITE_GEMINI_API_KEY` is bundled into browser code and is visible to users. This direct integration is for a fictional-data assignment demo only. A public production app should call Gemini through a server-side endpoint with a server-only API key.

## Deploy to Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Use the project root, the **Vite** framework preset, build command `npm run build`, and output directory `dist`.
3. Add the Supabase and Gemini variables above under **Project Settings → Environment Variables** for the deployments you need.
4. Deploy. Redeploy after changing environment variables.

[`vercel.json`](./vercel.json) rewrites role-route requests to the single-page app so direct links and refreshes work. The hardcoded login, exposed Gemini key, and open demo Supabase policies mean this deployment must use fictional data only.

## Project structure

- `src/components/` — Login, workspace layout, manager dashboard, employee dashboard, and reusable UI.
- `src/data/team.js` — Demo profiles and seeded local reviews.
- `src/services/reviews.js` — Supabase REST persistence and local-storage fallback.
- `src/services/gemini.js` — Gemini team-insight request and response handling.
- `supabase/schema.sql` — Review table, constraints, and demo policies.
- [`TECHNICAL_OVERVIEW.md`](./TECHNICAL_OVERVIEW.md) — One-page architecture and AI rationale.

## Checks

```sh
npm run build
npm run lint
```

The current build passes. Lint still reports existing `react-hooks/set-state-in-effect` issues in `src/App.jsx` and `src/components/ManagerDashboard.jsx`.
