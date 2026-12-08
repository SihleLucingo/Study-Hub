# StudyHub documentation

What StudyHub does, how it is built, and how to run and deploy it.

## Table of contents
1. [Overview](#overview)
2. [System architecture](#system-architecture)
3. [Technology stack](#technology-stack)
4. [Project structure](#project-structure)
5. [Setup and installation](#setup-and-installation)
6. [Frontend](#frontend)
7. [Server code](#server-code)
8. [Database schema](#database-schema)
9. [API](#api)
10. [Authentication](#authentication)
11. [Features](#features)
12. [Development guidelines](#development-guidelines)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)

## Overview

StudyHub is a study app. Students keep their study documents in it, chat with an AI assistant about them, generate flashcards, quizzes and summaries, plan a study timetable and save jobs they are interested in.

## System architecture

StudyHub is one Next.js 15 application deployed on Vercel. The pages and the server code ship together: the server code is route handlers in `app/api/`, which run as Vercel Functions.

```
┌──────────────────┐     ┌──────────────────────────┐     ┌────────────────────┐
│  Browser         │     │  Next.js on Vercel       │     │  Vercel AI Gateway │
│  (pages, local   │◄───►│  pages + app/api/*       │◄───►│  (default model    │
│   sign-in state) │     │  route handlers          │     │  gemini-2.5-flash) │
└──────────────────┘     └──────────────────────────┘     └────────────────────┘
                                      │
                                      ▼
                             ┌─────────────────┐
                             │  Neon Postgres  │
                             └─────────────────┘
```

The parts:
- Pages in `app/` render the UI and call `/api` on the same origin.
- Route handlers in `app/api/` read and write Neon Postgres and call models through AI Gateway.
- Neon Postgres, provisioned through the Vercel Marketplace, stores documents, chat history, generated content, timetables and saved jobs.
- Vercel AI Gateway routes model calls. On Vercel it authenticates with the project's OIDC token.
- Sign-in uses NextAuth for Google. Email accounts are kept in the browser.

## Technology stack

| Area | What the app uses |
| --- | --- |
| Framework | Next.js 15 App Router, React 19 |
| Language | JavaScript (`.jsx` and `.js` files) |
| Styling and UI | Tailwind CSS, Radix UI primitives, Lucide icons, Sonner notifications |
| Server code | Route handlers run as Vercel Functions (Node.js, Fluid Compute) |
| Database | Neon Postgres via `@neondatabase/serverless` (HTTP driver) |
| AI | AI SDK 7 (`ai` package) through Vercel AI Gateway |
| Structured output | zod schemas for flashcards, quiz and timetable |
| Sign-in | NextAuth (Google) |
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
├── contexts/                     # React context providers
├── db/migrations/                # Numbered SQL migrations
├── hooks/                        # Custom React hooks
├── lib/                          # ai.js, api.js, db.js, http.js, utils.js
├── public/                       # Static assets
└── scripts/migrate.mjs           # Migration runner
```

## Setup and installation

There is one app to install and run. It uses the Vercel project's database and AI Gateway access, also when running locally.

### Prerequisites
- Node.js 22 or later
- pnpm
- Access to the Vercel project, with the Neon integration connected

### Installation

```bash
pnpm install
npx vercel link
npx vercel env pull .env.local --yes
pnpm db:migrate
pnpm dev
```

Then open http://localhost:3000.

`vercel env pull` writes `.env.local` with the project's variables, including `DATABASE_URL` and a `VERCEL_OIDC_TOKEN` for AI Gateway. The token lasts 12 hours; pull again when it expires, or set `AI_GATEWAY_API_KEY` instead.

### Environment variables

Names only; see `.env.example`. Never commit `.env.local`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection, set by the Neon integration |
| `AI_GATEWAY_API_KEY` | AI Gateway key for local use if you do not use the pulled OIDC token |
| `AI_MODEL` | Optional model override, defaults to `google/gemini-2.5-flash` |
| `NEXTAUTH_URL` | Base URL for NextAuth |
| `NEXTAUTH_SECRET` | NextAuth signing secret |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |

## Frontend

The pages are described in more detail in `FRONTEND.md`.

### Chat page (`app/chat/[id]/page.jsx`)
Chat with the AI assistant. Replies stream in as they are generated, and messages on a saved document are kept as history.

### Document management
The library page (`app/library/page.jsx`) lists a user's documents. The document viewer (`app/documents/[id]/page.jsx`) shows a document and its AI features.

### Authentication pages
The login (`app/login/page.jsx`) and signup (`app/signup/page.jsx`) pages offer email accounts and Google sign-in. The forgot password page is `app/forgot-password/page.jsx`.

### AI generation features
From a document, the user can generate flashcards, a multiple choice quiz and a summary.

### Career Connect
The companies (`app/career-connect/companies/page.jsx`), jobs (`app/career-connect/jobs/page.jsx`) and profile (`app/career-connect/profile/page.jsx`) pages cover job listings and saved jobs.

### Timetable
The timetable page (`app/timetable/page.jsx`) creates a study timetable, and `app/timetable/view/page.jsx` shows it.

## Server code

All server code is route handlers in `app/api/`. There is no separate backend process.

### Shared helpers
`lib/db.js` exports `getSql()`, which returns the Neon client (created on first use, so a build works before `DATABASE_URL` exists), and `toDbId()`, which turns a browser id into a valid integer id or null. `lib/http.js` has the JSON response helpers. `lib/ai.js` holds the model id (`AI_MODEL` or `google/gemini-2.5-flash`) and a helper that caps prompt length.

### What the routes do
1. Document management: create, list, read, update and delete documents
2. Chat: stream replies from the model, and save and load chat history per document
3. AI content generation: flashcards, quizzes, summaries and timetables
4. Timetables: save and list study timetables
5. Career Connect: save, list and remove jobs
6. Health: report whether the database and AI Gateway are set up

Flashcards, quiz and timetable use structured output: the model fills a zod schema, so the shape of the result is fixed. Flashcards, quiz and summary results are stored against the document id when the document exists in the database, and returned from there on later calls.

## Database schema

The schema lives in `db/migrations/001_init.sql`. Migrations are numbered and idempotent, and each has a `-- check:` query that must read true. Apply them with `pnpm db:migrate`; `pnpm db:migrate:dry` lists pending files without changing anything. To change the schema, add the next numbered file instead of editing one that has run.

There are no users or user preferences tables. `user_id` columns are `TEXT` and hold the id the browser keeps: an email address for Google sign-in, a timestamp string for a local sign-up. Each table also has an index on its `user_id`, `document_id`, `quiz_id` or `timetable_id` column.

### documents
```sql
CREATE TABLE IF NOT EXISTS documents (
  id          INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id     TEXT NOT NULL,
  title       TEXT NOT NULL,
  content     TEXT,
  type        TEXT NOT NULL DEFAULT 'text',
  url         TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### chat_messages
```sql
CREATE TABLE IF NOT EXISTS chat_messages (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  document_id  INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  role         TEXT NOT NULL,
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### flashcards
```sql
CREATE TABLE IF NOT EXISTS flashcards (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  document_id  INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  question     TEXT NOT NULL,
  answer       TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### quizzes
```sql
CREATE TABLE IF NOT EXISTS quizzes (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  document_id  INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### quiz_questions
```sql
CREATE TABLE IF NOT EXISTS quiz_questions (
  id              INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  quiz_id         INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question        TEXT NOT NULL,
  options         JSONB NOT NULL,
  correct_answer  INTEGER NOT NULL
);
```

### summaries
```sql
CREATE TABLE IF NOT EXISTS summaries (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  document_id  INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### timetables
```sql
CREATE TABLE IF NOT EXISTS timetables (
  id          INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id     TEXT NOT NULL,
  title       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### timetable_sessions
```sql
CREATE TABLE IF NOT EXISTS timetable_sessions (
  id            INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  timetable_id  INTEGER NOT NULL REFERENCES timetables(id) ON DELETE CASCADE,
  day           TEXT NOT NULL,
  time          TEXT NOT NULL,
  subject       TEXT NOT NULL,
  topic         TEXT,
  duration      INTEGER
);
```

### saved_jobs
```sql
CREATE TABLE IF NOT EXISTS saved_jobs (
  id           INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id      TEXT NOT NULL,
  job_title    TEXT NOT NULL,
  company      TEXT NOT NULL,
  location     TEXT,
  job_type     TEXT,
  description  TEXT,
  url          TEXT,
  saved_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## API

All routes are under `/api` on the same origin as the pages. `API_ROUTES.md` has the request and response body for every route; this table lists them.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | Reports database and AI config without calling a model; 200 healthy, 503 otherwise |
| POST | `/chat` | Streams a chat reply as plain text lines `0:"chunk"\n` |
| GET | `/chat/history/[documentId]` | Saved messages for a document |
| POST | `/chat/save` | Save one chat message |
| POST | `/generate-flashcards` | Flashcards, stored per document when the document exists |
| POST | `/generate-quiz` | Quiz, stored per document when the document exists |
| POST | `/generate-summary` | Summary, stored per document when the document exists |
| POST | `/generate-timetable` | Study timetable, not stored |
| GET, POST | `/documents` | List a user's documents (without content) or create one |
| GET, PUT, DELETE | `/documents/[id]` | Read, update or delete one document |
| GET, POST | `/timetables` | List or save timetables |
| GET, POST | `/jobs/saved` | List or save jobs |
| DELETE | `/jobs/saved/[id]` | Remove a saved job |
| GET, POST | `/auth/[...nextauth]` | NextAuth Google sign-in |

Errors come back as `{ "error": "message" }` with status 400, 404 or 500.

### Limits
Vercel Functions accept request bodies up to 4.5 MB. PDFs and images are sent as base64 in JSON, so large uploads fail. The API trusts the `user_id` the browser sends; there is no server-side auth check.

## Authentication

There are two ways to sign in.

Google sign-in goes through NextAuth at `/api/auth/[...nextauth]`. After sign-in the browser uses the Google email address as the user id. Setup is in `GOOGLE_OAUTH_SETUP.md`.

Email sign-up and login happen entirely in the browser, in `contexts/auth-context.jsx` and the login and signup pages. Accounts are stored in the browser's local storage and the user id is a timestamp string. There are no register or login API routes, so an email account only exists in the browser that created it.

The auth context holds the current user, and the pages send that user's id with each API call. The server does not check it.

## Features

What a student can do in the app.

### AI chat assistant
The chat assistant helps with study material. Replies stream in as they are generated, and the conversation on a saved document is kept so it can be loaded again.

### Document management
Users can create, view, edit and delete study documents. Each document can have flashcards, a quiz and a summary generated from it.

### AI content generation
StudyHub generates study material from documents:
- Flashcards with a question and answer each
- Multiple choice quizzes
- Summaries of the document
- Study timetables from a list of subjects and hours

### Career Connect
Career Connect lets users browse job listings and companies, and save jobs to come back to.

### Timetable planner
The timetable planner builds a study schedule with AI from the user's subjects, hours per day and preferences, and saves it.

## Development guidelines

Follow the patterns already in the repo. `DEVELOPER_GUIDE.md` has more detail.

### Code structure
- Route handlers in `app/api/`
- Pages in `app/`
- Reusable components in `components/`
- Shared helpers in `lib/`; database access goes through `getSql()` in `lib/db.js`
- Schema changes as new numbered files in `db/migrations/`

### Naming conventions
- camelCase for JavaScript variables and functions
- PascalCase for React components
- UPPER_CASE for constants
- snake_case for database tables and columns

### Error handling
- Return errors from route handlers with the helpers in `lib/http.js`
- Show the user a plain message when a request fails
- Log the full error on the server, not in the response

### Testing
There is no automated test suite. Check changes with `/api/health`, the `/test-chat` page and the feature itself. See `CHAT-TEST-GUIDE.md`.

### Security
- Keep SQL in `getSql()` tagged templates so values go as parameters
- Never commit `.env.local` or print env values
- Remember that the API trusts the `user_id` it is sent

## Deployment

The app deploys to Vercel. Push to the Git repo connected to the Vercel project, or run `npx vercel deploy`.

Environment variables live on the Vercel project. The Neon integration sets `DATABASE_URL`, and AI Gateway authenticates with the project's OIDC token, so no AI key is needed there. Set the NextAuth and Google variables on the project too, and redeploy after any change.

Apply new migrations to the live database with `pnpm db:migrate` before deploying code that reads them.

## Troubleshooting

Start with `/api/health`; it covers most setup problems.

### Health check fails
Open `/api/health`. If `database` is `not configured`, `DATABASE_URL` is missing: connect the Neon integration and run `npx vercel env pull .env.local --yes`. If it is `unreachable`, the variable is set but the connection failed. If `ai.auth` is `not configured`, there is no `AI_GATEWAY_API_KEY` or `VERCEL_OIDC_TOKEN`.

### AI replies fail locally after a while
The pulled `VERCEL_OIDC_TOKEN` lasts 12 hours. Run `npx vercel env pull .env.local --yes` again and restart `pnpm dev`.

### A page shows "failed" errors
Look at the terminal running `pnpm dev`, or the function logs on Vercel, for lines starting `[api]`. They name the step that failed.

### Uploading a large PDF or image fails
Request bodies are capped at 4.5 MB, and files are sent as base64, which makes them larger. Use a smaller file.

### "Module not found" errors
Reinstall dependencies with `pnpm install`.

### Database errors about missing tables
Run `pnpm db:migrate` against the database in `DATABASE_URL`, and confirm every check reads true.
