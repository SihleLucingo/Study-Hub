# API reference

The API is the route handlers in `app/api`, served by Vercel Functions from the same origin as the pages. Every route takes and returns JSON except `/api/chat`, which streams text. Errors come back as `{ "error": "message" }` with status 400 for a bad request, 404 for a missing record and 500 when the database or AI call fails (the server log has the detail).

The routes trust the `user_id` the browser sends. There is no server-side session check yet.

## Chat

The assistant chat and the per-document message history.

### POST /api/chat

Request:

```json
{ "messages": [{ "role": "user", "content": "Explain photosynthesis" }] }
```

Only `user` and `assistant` messages with text are sent to the model; other fields (such as `id`) are ignored. The response is `text/plain`, one line per chunk:

```
0:"Photosynthesis is"
0:" how plants"
```

If the model call fails, the stream ends with one line saying the AI service could not answer. Timeout is 60 seconds.

### GET /api/chat/history/[documentId]

Returns `{ "messages": [{ "id", "document_id", "role", "content", "created_at" }] }`, oldest first. An id that is not a database id returns an empty list.

### POST /api/chat/save

Request: `{ "document_id": 12, "role": "user", "content": "..." }`. Role is `user` or `assistant`. Returns `{ "success": true, "message_id": 40 }`, or 404 when the document does not exist.

## Study materials

All three take the same request:

```json
{ "documentId": 12, "documentTitle": "Cell biology", "documentContent": "..." }
```

When `documentId` is a document in the database, the first result is saved and later calls return the saved result without calling the model. Other ids (for example ones only kept in the browser) are generated every time and not saved. The content is cut to 2,000 characters for flashcards and quiz, and 3,000 for the summary.

### POST /api/generate-summary

Returns `{ "summary": "..." }`.

### POST /api/generate-flashcards

Returns `{ "flashcards": [{ "question": "...", "answer": "..." }] }`.

### POST /api/generate-quiz

Returns `{ "questions": [{ "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": 0 }] }`. `correctAnswer` is the index of the right option. Questions whose answer index falls outside the options are dropped.

### POST /api/generate-timetable

Request: `{ "subjects": ["Maths", "Physics"], "hoursPerDay": 4, "days": 7, "preferences": "Mornings" }`. Nothing is saved.

Returns:

```json
{
  "timetable": [
    { "day": "Monday", "sessions": [{ "time": "9:00 AM - 10:30 AM", "subject": "Maths", "topic": "Algebra", "duration": 90 }] }
  ],
  "tips": ["..."]
}
```

## Documents

A document is one item in the library: typed text, a PDF, an image or a YouTube link.

### GET /api/documents?user_id=...

Returns `{ "documents": [{ "id", "user_id", "title", "type", "url", "created_at", "updated_at" }] }`, newest change first. The list leaves out `content`; fetch one document to read it.

### POST /api/documents

Request: `{ "user_id": "a@b.com", "title": "Notes", "content": "...", "type": "text", "url": null }`. `type` is `text`, `pdf`, `image` or `youtube`. PDFs and images arrive as base64 in `content`, so the whole request must stay under 4.5 MB. Returns `{ "success": true, "document_id": 12 }`.

### GET /api/documents/[id]

Returns `{ "document": { "id", "user_id", "title", "content", "type", "url", "created_at", "updated_at" } }`, or 404.

### PUT /api/documents/[id]

Request: `{ "title": "...", "content": "..." }`. Either field may be left out and keeps its old value. Returns `{ "success": true, "message": "Document updated successfully" }`.

### DELETE /api/documents/[id]?user_id=...

Deletes the document if it belongs to that user, along with its chat, flashcards, quizzes and summary. Returns `{ "success": true }`.

## Timetables

Timetables a user saved from the timetable page.

### GET /api/timetables?user_id=...

Returns `{ "timetables": [{ "id", "user_id", "title", "created_at", "updated_at", "sessions": [{ "id", "timetable_id", "day", "time", "subject", "topic", "duration" }] }] }`.

### POST /api/timetables

Request: `{ "user_id": "a@b.com", "title": "Exam week", "sessions": [{ "day": "Monday", "time": "9:00 AM", "subject": "Maths", "topic": "Algebra", "duration": 90 }] }`. Sessions without a day, time or subject are skipped. Returns `{ "success": true, "timetable_id": 3 }`.

## Saved jobs

Jobs a user saved in Career Connect.

### GET /api/jobs/saved?user_id=...

Returns `{ "jobs": [{ "id", "user_id", "job_title", "company", "location", "job_type", "description", "url", "saved_at" }] }`.

### POST /api/jobs/saved

Request: `{ "user_id": "a@b.com", "job_title": "Intern", "company": "Acme", "location": "", "job_type": "", "description": "", "url": "" }`. `job_title` and `company` are required. Returns `{ "success": true, "job_id": 7 }`.

### DELETE /api/jobs/saved/[id]?user_id=...

Deletes the job if it belongs to that user. Returns `{ "success": true }`.

## Health

Use this first when something on the API fails.

### GET /api/health

Checks the database with `SELECT 1` and whether AI Gateway credentials are present. It does not call a model. Returns 200 when both are fine and 503 otherwise:

```json
{
  "status": "healthy",
  "database": "connected",
  "ai": { "provider": "Vercel AI Gateway", "model": "google/gemini-2.5-flash", "auth": "configured" },
  "timestamp": "2026-12-07T13:54:25.531Z"
}
```

`database` reads `connected`, `not configured` (no `DATABASE_URL`) or `unreachable`.

## Sign-in

`/api/auth/[...nextauth]` is NextAuth with the Google provider. Email sign-up and login happen in the browser (`contexts/auth-context.jsx`) and do not call the API.
