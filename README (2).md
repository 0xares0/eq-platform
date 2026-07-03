# EQ Platform

## Stack
- **Frontend:** Next.js (App Router) + Tailwind, axios for API calls
- **Backend:** Standalone Express.js API
- **Database + Auth:** Supabase (Postgres + Supabase Auth)

## How auth actually flows
1. Frontend calls `POST /api/auth/signup` or `/login` on the Express backend.
2. Express calls Supabase Auth (using the **anon key**) — Supabase issues a JWT access token.
3. Express returns that token to the frontend, which stores it (currently `localStorage`, see trade-off note below) and sends it as `Authorization: Bearer <token>` on every subsequent request.
4. Express verifies the token on protected routes via `supabase.auth.getUser(token)`, then uses the **service role key** to query Postgres directly (bypassing RLS, but every query is manually scoped to `req.user.id`).

## Setup
### 1. Supabase project
- Create a project at supabase.com
- Run `backend/db/schema.sql` in the SQL editor
- Grab your Project URL, anon key, and service role key from Settings > API
- In Auth settings, decide whether to require email confirmation (affects signup flow)

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in your Supabase keys
npm install
npm run dev             # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev             # http://localhost:3000
```

## What's built (vertical slice)
- Signup / login / logout / session check
- Auto-created `profiles` row on signup (via DB trigger)
- Full ARISE assessment: question stepper → scoring engine → EQ result → results page
- Dashboard wired to `/api/dashboard` (EQ score, today's mood, streak, upcoming tasks)
- Completing the assessment auto-creates: the `eq_results` row, 2 growth tasks per weak pillar, and the `Daily Reflection` / `Daily Mood Check-in` habit rows

## The ARISE scoring engine (`backend/src/utils/scoring.js`)
- 15 Likert questions (3 per pillar: Awareness, Regulation, Interpersonal Intelligence, Stress Intelligence, Expression), 1-5 scale
- Negatively-phrased questions are reverse-scored (flipped 1↔5) before averaging
- Each pillar score = average of its 3 questions, normalized to 0-100
- Overall EQ score = average of the 5 pillar scores
- Strengths = pillars ≥75, Weaknesses = pillars ≤50 (always returns at least one of each)
- 1 multi-select question (not scored) captures actual triggers directly, feeding `eq_results.triggers`
- Recommendations are a static library, 2 actions per weak pillar — swap the content in `RECOMMENDATIONS` any time, no code changes needed elsewhere

## What's NOT built yet (next slices, in suggested order)
1. Daily mood check-in + emotion wheel UI
2. Daily reflection journal (CRUD)
3. Habit/streak auto-tracking (increment `habits.current_streak` when a check-in/journal happens — currently the rows exist but nothing increments them yet)
4. Progress dashboard (mood trends, common emotions, consistency %) — likely needs aggregation queries or a scheduled job

## Decisions I made that you should sanity-check
- **Token storage is `localStorage`**, confirmed OK for now, swappable to httpOnly cookies later if needed.
- **Scoring formula** is documented above — thresholds (75/50) and the reverse-scored questions are the two things most worth double-checking against how the ARISE framework is meant to feel in practice.
- **Recommendation content** (`RECOMMENDATIONS` in `scoring.js`) is starter copy I wrote from the pillar descriptions in your doc — worth a review pass before this goes live.

## Project structure
```
eq-platform/
├── backend/
│   ├── db/schema.sql
│   └── src/
│       ├── config/supabase.js
│       ├── middleware/auth.js
│       ├── routes/{auth,dashboard}.js
│       └── server.js
└── frontend/
    ├── app/{login,signup,dashboard}/page.js
    ├── lib/{axios,auth-context}.js
    └── tailwind.config.js  (Amethyst #9649CB / Periwinkle #B0BBF3)
```
