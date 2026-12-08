# Database

Study Hub uses Neon Postgres, added to the Vercel project from the Vercel Marketplace. The integration sets `DATABASE_URL` on the project. The app talks to it with the Neon HTTP driver (`@neondatabase/serverless`) through `getSql()` in `lib/db.js`, which opens the client on first use so `next build` works without the variable.

## Migrations

The schema is in `db/migrations/`, one numbered file per change:

```
db/migrations/001_init.sql
```

Each file is idempotent (`CREATE TABLE IF NOT EXISTS` and so on) and has a `-- check:` comment holding a query that must return true once the file has run.

```bash
pnpm db:migrate:dry   # list files that have not run, change nothing
pnpm db:migrate       # run them in order, record them in schema_migrations, run every check
```

The script reads `DATABASE_URL` from the environment or `.env.local` and exits with an error if any check reads false. Each file runs in its own transaction.

Rules for changing the schema: add the next number, never edit a file that has already run, and apply the migration to production before deploying code that reads the new columns.

## Ids and users

Ids are Postgres identity integers. `user_id` columns are text and hold whatever id the browser keeps for the signed-in person: the email address for Google sign-in, or a timestamp string for email sign-up (which lives in the browser). There is no users table.

The API turns any document id that is not a positive 32-bit integer into "not found", because the browser also keeps documents under local ids that never reached the database.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `documents` | id, user_id, title, content, type, url, created_at, updated_at | `type` is text, pdf, image or youtube. PDFs and images are stored as base64 in `content` |
| `chat_messages` | id, document_id, role, content, created_at | Deleted with their document |
| `flashcards` | id, document_id, question, answer, created_at | Cached generator output, deleted with their document |
| `quizzes` | id, document_id, title, created_at | The newest quiz per document is the one served |
| `quiz_questions` | id, quiz_id, question, options (jsonb), correct_answer | `correct_answer` is the index into `options` |
| `summaries` | id, document_id, content, created_at | One per document, replaced on regenerate |
| `timetables` | id, user_id, title, created_at, updated_at | |
| `timetable_sessions` | id, timetable_id, day, time, subject, topic, duration | `duration` in minutes, deleted with their timetable |
| `saved_jobs` | id, user_id, job_title, company, location, job_type, description, url, saved_at | |
| `schema_migrations` | name, applied_at | Written by `scripts/migrate.mjs` |

Every foreign key uses `ON DELETE CASCADE`. There are indexes on each `user_id`, `document_id`, `quiz_id` and `timetable_id` column.

## Old SQLite data

The old Flask backend kept its data in a local `study_hub.db` SQLite file. Nothing was copied from it into Neon. Its `users` and `user_preferences` tables were never read by the app and have no Postgres version.
