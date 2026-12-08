# Study Hub

Study Hub is a study app. You add a document (text, PDF, image or YouTube link), and it writes a summary, flashcards and a multiple choice quiz from it, and lets you chat with an AI assistant about it. It also has a study timetable builder, a library of your documents and a Career Connect section for jobs and companies.

The whole app runs on Vercel as one Next.js project: the pages, the API, the database and the AI calls.

## Stack

| Part | What it uses |
| --- | --- |
| App and API | Next.js 15 App Router. The API is route handlers in `app/api/*`, running as Vercel Functions on Node.js |
| Database | Neon Postgres from the Vercel Marketplace, queried with `@neondatabase/serverless` |
| AI | AI SDK 7 (`ai`) through Vercel AI Gateway, default model `google/gemini-2.5-flash` |
| Sign-in | NextAuth with Google, plus email sign-up kept in the browser (`contexts/auth-context.jsx`) |
| UI | Tailwind CSS 4, shadcn/ui on Radix, Lucide icons |
| Analytics | Vercel Analytics |

There is no separate backend server. The Flask and SQLite backend that used to live in `backend/` and run on Railway has been replaced by the routes in `app/api`.

## Project layout

```
app/
  api/                    server routes (Vercel Functions)
    chat/                 streaming chat, chat history, save message
    documents/            list, create, read, update, delete
    generate-flashcards/  generate-quiz/  generate-summary/  generate-timetable/
    timetables/           jobs/saved/  health/  auth/[...nextauth]/
  library/  documents/[id]/  chat/  timetable/  career-connect/  ...   pages
components/               shared UI and shadcn/ui components
contexts/auth-context.jsx sign-in state
db/migrations/            numbered SQL migrations (001_init.sql)
lib/
  db.js                   Neon client (getSql) and id parsing
  ai.js                   model setting for AI Gateway
  http.js                 JSON response helpers
  api.js                  browser helpers that call /api
scripts/migrate.mjs       applies migrations and runs their check queries
```

## Getting started

You need Node.js 22 or later, pnpm, and access to the Vercel project.

```bash
pnpm install
npx vercel link
npx vercel env pull .env.local --yes
pnpm db:migrate
pnpm dev
```

The app runs at http://localhost:3000. Open http://localhost:3000/api/health to check that the database and AI Gateway are set up; it returns `"status": "healthy"` when both are.

`vercel env pull` writes `DATABASE_URL` from the Neon integration and a `VERCEL_OIDC_TOKEN` that AI Gateway accepts. That token lasts 12 hours, so pull again when chat stops answering, or put an `AI_GATEWAY_API_KEY` in `.env.local` instead.

If the Vercel project has no database yet, add one with `npx vercel install neon` (or Storage in the Vercel dashboard), then pull the env again.

## Environment variables

`.env.example` lists every name. Values never go in git.

| Name | Where it comes from |
| --- | --- |
| `DATABASE_URL` | Set by the Neon integration on the Vercel project |
| `AI_GATEWAY_API_KEY` | Only needed locally if you don't use `vercel env pull`. On Vercel the project's OIDC token is used |
| `AI_MODEL` | Optional. Any AI Gateway model id, default `google/gemini-2.5-flash` |
| `NEXTAUTH_URL` | The site URL, `http://localhost:3000` locally |
| `NEXTAUTH_SECRET` | A random string; must be set on Vercel |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth client, see `GOOGLE_OAUTH_SETUP.md` |

## Database

The schema is in `db/migrations/`. Each file is numbered and safe to run twice, and each has a `-- check:` query that must read true after it runs. `pnpm db:migrate` applies the pending files in order and records them in `schema_migrations`; `pnpm db:migrate:dry` lists what would run without changing anything. To change the schema, add the next number (for example `002_add_folders.sql`). Never edit a migration that has already run.

Apply a migration to the production database before deploying code that reads it. See `DATABASE.md` for the tables.

## API

All routes live under `/api`. `BACKEND_API.md` has the request and response shapes.

| Route | Methods | Does |
| --- | --- | --- |
| `/api/chat` | POST | Streams the assistant's reply as lines of `0:"text"` |
| `/api/chat/history/[documentId]` | GET | Saved chat messages for a document |
| `/api/chat/save` | POST | Saves one chat message |
| `/api/generate-summary` | POST | Summary of a document, cached per document |
| `/api/generate-flashcards` | POST | Flashcards, cached per document |
| `/api/generate-quiz` | POST | Multiple choice quiz, cached per document |
| `/api/generate-timetable` | POST | AI study timetable |
| `/api/documents` | GET, POST | List a user's documents, create one |
| `/api/documents/[id]` | GET, PUT, DELETE | Read, update, delete one document |
| `/api/timetables` | GET, POST | Saved timetables |
| `/api/jobs/saved` | GET, POST | Saved jobs |
| `/api/jobs/saved/[id]` | DELETE | Remove a saved job |
| `/api/health` | GET | Database and AI setup status |
| `/api/auth/[...nextauth]` | GET, POST | Google sign-in |

## Deploying

Push to the Git repository connected to the Vercel project and Vercel builds and deploys it. `npx vercel deploy` works too. Run `pnpm db:migrate` against production first when a deploy includes a new migration.

## Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Local dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm db:migrate` | Apply pending migrations and run their checks |
| `pnpm db:migrate:dry` | List pending migrations, change nothing |

## Known limits

Vercel Functions accept request bodies up to 4.5 MB. PDFs and images are still sent to `/api/documents` as base64 inside JSON, so a file over roughly 3 MB fails to save. Moving uploads to Vercel Blob would remove that limit.

The API trusts the `user_id` the browser sends, as the old backend did. Anyone who knows a document id can read it. Checking the signed-in user on the server needs email sign-up to move from the browser to the server first.
