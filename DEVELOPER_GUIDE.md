# StudyHub developer guide

How StudyHub is built, run locally and deployed.

## Table of contents
1. [Introduction](#introduction)
2. [Project overview](#project-overview)
3. [Technology stack](#technology-stack)
4. [Project structure](#project-structure)
5. [Development environment setup](#development-environment-setup)
6. [Frontend development](#frontend-development)
7. [Server development](#server-development)
8. [Database](#database)
9. [API summary](#api-summary)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Contributing guidelines](#contributing-guidelines)

## Introduction

This guide is for developers working on StudyHub. It covers the project structure, local setup, how the server code is organised, and how changes get deployed.

## Project overview

StudyHub is a study app built as a single Next.js 15 application. Pages and server code live in the same repo: the server code is Next.js route handlers in `app/api/`, which run as Vercel Functions. Data is stored in Neon Postgres and the AI features call models through Vercel AI Gateway.

The app includes:
- AI chat assistant with streamed replies
- Document library and viewer
- AI-generated flashcards, quizzes and summaries
- Study timetable planner
- Career Connect job tracking

## Technology stack

| Area | What the app uses |
| --- | --- |
| Framework | Next.js 15 App Router, React 19 |
| Language | JavaScript (`.jsx` and `.js` files) |
| Styling and UI | Tailwind CSS, Radix UI primitives in `components/ui/`, Lucide icons |
| Server code | Route handlers in `app/api/`, run as Vercel Functions (Node.js, Fluid Compute) |
| Database | Neon Postgres from the Vercel Marketplace, through `@neondatabase/serverless` (HTTP driver) |
| AI | AI SDK 7 (`ai` package) through Vercel AI Gateway, default model `google/gemini-2.5-flash` |
| Structured output | zod schemas for flashcards, quiz and timetable |
| Sign-in | NextAuth for Google; email accounts kept in the browser |
| Package manager | pnpm |

## Project structure

```
.
├── app/                          # Pages and route handlers
│   ├── api/                      # Route handlers (Vercel Functions)
│   ├── career-connect/           # Career Connect pages
│   ├── chat/                     # Chat pages
│   ├── documents/                # Document viewer
│   ├── library/                  # Document library
│   ├── login/                    # Login page
│   ├── signup/                   # Signup page
│   ├── test-chat/                # Chat test page
│   └── timetable/                # Timetable pages
├── components/                   # Reusable UI components
├── contexts/                     # React context providers (auth)
├── db/migrations/                # Numbered SQL migrations (001_init.sql)
├── hooks/                        # Custom React hooks
├── lib/                          # ai.js, api.js, db.js, http.js, utils.js
├── public/                       # Static assets
└── scripts/migrate.mjs           # Migration runner
```

## Development environment setup

Local development runs against the Vercel project's own environment variables, pulled into `.env.local`.

### Prerequisites
- Node.js 22 or later (`engines` in `package.json`)
- pnpm
- Access to the Vercel project, with the Neon integration connected

### Install and run

```bash
pnpm install
npx vercel link
npx vercel env pull .env.local --yes
pnpm db:migrate
pnpm dev
```

Then open http://localhost:3000.

`vercel link` connects your checkout to the Vercel project. `vercel env pull` writes `.env.local` with the project's variables, including `DATABASE_URL` and a `VERCEL_OIDC_TOKEN` that AI Gateway accepts locally. That token lasts 12 hours; pull again when it expires.

### Environment variables

The names are listed in `.env.example`. Never commit `.env.local` or paste its values anywhere.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection, set on the Vercel project by the Neon integration |
| `AI_GATEWAY_API_KEY` | Optional locally if you use `VERCEL_OIDC_TOKEN` from `vercel env pull`; not needed on Vercel, which uses the project's OIDC token |
| `AI_MODEL` | Optional model override, defaults to `google/gemini-2.5-flash` |
| `NEXTAUTH_URL` | Base URL for NextAuth, `http://localhost:3000` locally |
| `NEXTAUTH_SECRET` | NextAuth signing secret |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in, see `GOOGLE_OAUTH_SETUP.md` |

## Frontend development

The pages are React components in `app/`. More detail is in `FRONTEND.md`.

### Component structure
- Pages live in `app/`
- Reusable components live in `components/`
- Context providers live in `contexts/`
- Custom hooks live in `hooks/`
- Shared helpers live in `lib/`

### Creating new components
1. Create a new `.jsx` file in `components/`
2. Use PascalCase for component names
3. Follow the existing Tailwind patterns

Example:
```jsx
import { Button } from "@/components/ui/button"

export function MyComponent({ title, onClick }) {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold">{title}</h2>
      <Button onClick={onClick}>Click me</Button>
    </div>
  )
}
```

### State management
The auth context (`contexts/auth-context.jsx`) holds the signed-in user. For Google sign-in the user id is the email address; for a local email sign-up it is a timestamp string, and the account is kept in the browser's local storage. Theme (dark or light) comes from `next-themes` through `components/theme-provider.jsx`.

### Calling the API
Pages call the route handlers on the same origin under `/api`, either through the helpers in `lib/api.js` or with `fetch` directly. There is no separate API URL to configure.

### Routing
The app uses the Next.js App Router with file-based routing. Dynamic segments use brackets (for example `[id]`), and route handlers read them with `(await params).id`.

## Server development

All server code is route handlers in `app/api/`. There is no separate backend process.

### Route handlers
Each API route is a `route.js` file under `app/api/` that exports functions named after HTTP methods (`GET`, `POST`, `PUT`, `DELETE`). Shared helpers:

| File | What it gives you |
| --- | --- |
| `lib/db.js` | `getSql()`, the Neon client (created on first use), and `toDbId()` to turn a browser id into a valid integer id or null |
| `lib/http.js` | `json()`, `badRequest()`, `serverError()` and `readJson()` |
| `lib/ai.js` | `MODEL` (from `AI_MODEL` or the default) and `clip()` to cap prompt text |

### Adding a route

```js
import { getSql } from "@/lib/db"
import { badRequest, json, readJson, serverError } from "@/lib/http"

export async function POST(request) {
  const body = await readJson(request)
  if (!body?.user_id) return badRequest("user_id is required")

  try {
    const [row] = await getSql()`SELECT count(*)::int AS n FROM documents WHERE user_id = ${String(body.user_id)}`
    return json({ count: row.n })
  } catch (error) {
    return serverError("Counting documents", error)
  }
}
```

Values in the tagged template are sent as query parameters, so they are not spliced into the SQL text. `serverError` logs the full error and returns a short message to the browser.

### AI calls
Routes pass the model id string to AI SDK functions, and AI Gateway routes the call. Use `streamText` for chat and `generateText` with `Output.object({ schema })` and a zod schema when you need a fixed JSON shape, as the flashcard, quiz and timetable routes do. Set `export const maxDuration = 60` on routes that call a model.

The flashcard, quiz and summary routes store their result against the document id when that document exists in the database, and return the stored result on later calls.

### Limits
Vercel Functions accept request bodies up to 4.5 MB. PDFs and images are sent as base64 in JSON, so large uploads fail. The routes trust the `user_id` the browser sends; there is no server-side auth check.

## Database

The schema is in numbered SQL files in `db/migrations/`, starting with `001_init.sql`. Each file is idempotent and has a `-- check:` comment holding a query that must read true after it runs.

```bash
pnpm db:migrate:dry   # list pending migrations, change nothing
pnpm db:migrate       # apply pending migrations, then run every check query
```

The runner (`scripts/migrate.mjs`) reads `DATABASE_URL` from the environment or `.env.local` and never prints it. To change the schema, add the next numbered file (`002_...sql`); never edit a migration that has already run. Apply a migration to the live database before deploying code that reads it.

Tables: `documents`, `chat_messages`, `flashcards`, `quizzes`, `quiz_questions`, `summaries`, `timetables`, `timetable_sessions` and `saved_jobs`. There are no users or user preferences tables. `user_id` columns are `TEXT` and hold the id the browser keeps. Chat messages, flashcards, quizzes and summaries are deleted with their document.

## API summary

All routes are under `/api`. Request and response shapes are in `API_ROUTES.md`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | Database and AI config check, 200 healthy or 503 |
| POST | `/chat` | Streams a chat reply as `0:"chunk"\n` lines |
| GET | `/chat/history/[documentId]` | Saved messages for a document |
| POST | `/chat/save` | Save one chat message |
| POST | `/generate-flashcards` | Flashcards, stored per document |
| POST | `/generate-quiz` | Quiz, stored per document |
| POST | `/generate-summary` | Summary, stored per document |
| POST | `/generate-timetable` | Study timetable (not stored) |
| GET, POST | `/documents` | List (without content) or create documents |
| GET, PUT, DELETE | `/documents/[id]` | Read, update or delete one document |
| GET, POST | `/timetables` | List or save timetables |
| GET, POST | `/jobs/saved` | List or save jobs |
| DELETE | `/jobs/saved/[id]` | Remove a saved job |
| GET, POST | `/auth/[...nextauth]` | NextAuth Google sign-in |

## Testing

The repo has no automated test suite. To check a change by hand:

1. Open `/api/health` and confirm it returns `"status": "healthy"`.
2. Open `/test-chat` and send a message (see `CHAT-TEST-GUIDE.md`).
3. Use the feature you changed in the app, and watch the terminal running `pnpm dev` for `[api]` errors.
4. For schema changes, run `pnpm db:migrate:dry` first, then `pnpm db:migrate`, and confirm every check passes.

Treat a local run as live until you have checked which database `DATABASE_URL` points to. Writes from your machine land in that database.

## Deployment

The app deploys to Vercel. Push to the Git repo connected to the Vercel project, or run:

```bash
npx vercel deploy
```

Set environment variables on the Vercel project, not in files. The Neon integration sets `DATABASE_URL`, and AI Gateway uses the project's OIDC token, so `AI_GATEWAY_API_KEY` is not needed there. Redeploy after changing an env var.

Run any new migration against the live database before the code that reads it is deployed.

## Contributing guidelines

Keep changes small and say plainly what each one does.

### Code style
1. Follow the patterns already in `app/api/` and `lib/`
2. Use descriptive variable and function names
3. Add comments for logic that is not obvious

### Git workflow
1. Create a feature branch
2. Make your changes
3. Commit with messages that say what changed
4. Push and open a pull request

### Pull request process
1. Check your change by hand as described under Testing
2. Update the docs if routes, env vars or the schema changed
3. Note any migration the PR needs, and whether it has been applied
4. Request a review

### Issue reporting
1. Check existing issues before creating a new one
2. Use descriptive titles
3. Include steps to reproduce
4. Attach relevant screenshots or logs, with any secrets removed
