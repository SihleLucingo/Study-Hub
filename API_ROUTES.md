# API routes

Every route lives in `app/api/` as a Next.js route handler and runs as a Vercel Function (Node.js, Fluid Compute). There is no separate backend. Routes read and write Neon Postgres through `getSql()` in `lib/db.js`, and the AI routes call models through Vercel AI Gateway with AI SDK 7. The default model is `google/gemini-2.5-flash`; set `AI_MODEL` to change it.

The browser calls these routes on the same origin through `lib/api.js` (base path `/api`) or with `fetch` directly from the pages.

## Table of contents
1. [Conventions](#conventions)
2. [Health](#health)
3. [Chat](#chat)
4. [Chat history](#chat-history)
5. [Generation](#generation)
6. [Documents](#documents)
7. [Timetables](#timetables)
8. [Career Connect](#career-connect)
9. [Sign-in](#sign-in)

## Conventions

All routes except chat return JSON. A failed request returns `{ "error": "message" }` with status 400 for bad input, 404 for a missing record, or 500 when the database or model call fails. A 500 body names the step that failed, for example `"Generating quiz failed"`; the full error goes to the function logs.

User ids are strings. The browser keeps the id: the email address for Google sign-in, a timestamp string for a local email sign-up. The routes trust whatever `user_id` the browser sends; there is no server-side check that the caller owns it.

Vercel Functions accept request bodies up to 4.5 MB. PDFs and images are sent as base64 inside the JSON body, so large uploads fail at that limit.

Record ids are integers. Ids that are not a positive whole number are treated as not found.

## Health

One route for checking that the deployment is set up.

### GET /api/health

Reports whether the database answers and whether AI Gateway auth is set up. It does not call a model.

Response, status 200 when healthy and 503 otherwise:
```json
{
  "status": "healthy",
  "database": "connected",
  "ai": { "provider": "Vercel AI Gateway", "model": "google/gemini-2.5-flash", "auth": "configured" },
  "timestamp": "2026-01-01T09:00:00.000Z"
}
```

`database` is `connected`, `unreachable` (`DATABASE_URL` set but the query failed) or `not configured`. `ai.auth` is `configured` when `AI_GATEWAY_API_KEY` or `VERCEL_OIDC_TOKEN` is set, or when running on Vercel.

## Chat

The chat route talks to the model. It does not save anything; the pages save messages with the chat history routes.

### POST /api/chat

Sends the conversation to the model and streams the answer.

Request body:
```json
{
  "messages": [
    { "role": "user", "content": "Explain photosynthesis in two lines." }
  ]
}
```

Only messages with role `user` or `assistant` and non-empty string content are sent to the model. The route returns 400 if `messages` is missing or empty, or if no message has text.

The response is `text/plain`, streamed as one line per chunk:
```
0:"Photosynthesis is "
0:"how plants turn light into sugar."
```

Each line is `0:` followed by a JSON string. If the model call fails after the stream starts, the last line is `0:"Sorry, the AI service could not answer just now. Please try again."` and the error is logged as `[api] chat stream:`. The function may run for up to 60 seconds.

## Chat history

These routes store chat messages per document in the `chat_messages` table.

### GET /api/chat/history/[documentId]

Returns the saved messages for a document, oldest first. An id that is not a valid record id returns an empty list.

Response:
```json
{
  "messages": [
    {
      "id": 12,
      "document_id": 4,
      "role": "user",
      "content": "Message content",
      "created_at": "2026-01-01T09:00:00.000Z"
    }
  ]
}
```

### POST /api/chat/save

Saves one chat message against a document.

Request body:
```json
{
  "document_id": 4,
  "role": "assistant",
  "content": "Message content"
}
```

`document_id`, `role` (`user` or `assistant`) and `content` are required, or the route returns 400. It returns 404 if the document does not exist.

Response:
```json
{ "success": true, "message_id": 12 }
```

## Generation

The flashcard, quiz and summary routes take the same body:
```json
{
  "documentId": 4,
  "documentTitle": "Cell biology notes",
  "documentContent": "Document text..."
}
```

When `documentId` is a document in the database, each route first returns the stored result for it if one exists. Otherwise it generates a new result and stores it against that document. If the document is not in the database (for example a document that only exists in the browser), the result is generated and returned but not stored.

Flashcards, quiz and timetable use structured output: the model fills a zod schema, so the response shape is fixed. Each of these routes may run for up to 60 seconds.

### POST /api/generate-flashcards

Asks for 5 flashcards, using the first 2,000 characters of `documentContent`. Cards with an empty question or answer are dropped.

Response:
```json
{
  "flashcards": [
    { "question": "Question text", "answer": "Answer text" }
  ]
}
```

### POST /api/generate-quiz

Asks for a 5-question multiple choice quiz with 4 options per question, using the first 2,000 characters of `documentContent`. Questions with fewer than 2 options or an out-of-range answer index are dropped. `correctAnswer` is the zero-based index of the right option.

Response:
```json
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}
```

### POST /api/generate-summary

Writes a summary from the first 3,000 characters of `documentContent`, as plain text with bullet points or sections.

Response:
```json
{ "summary": "Summary text..." }
```

### POST /api/generate-timetable

Generates a study timetable. Nothing is stored; the timetable page saves the result with `POST /api/timetables`.

Request body:
```json
{
  "subjects": ["Math", "Science", "History"],
  "hoursPerDay": 4,
  "days": 7,
  "preferences": "Morning sessions for Math"
}
```

`hoursPerDay` defaults to 4 and `days` to 7. With no subjects the prompt asks for general studies.

Response (`duration` is in minutes):
```json
{
  "timetable": [
    {
      "day": "Monday",
      "sessions": [
        { "time": "9:00 AM - 10:30 AM", "subject": "Math", "topic": "Algebra", "duration": 90 }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2"]
}
```

## Documents

Documents belong to a `user_id`. PDFs and images are stored in `content` as base64 data.

### GET /api/documents?user_id=...

Lists a user's documents, most recently updated first. `user_id` is required. The list leaves out `content` to keep responses small; fetch a single document to read it.

Response:
```json
{
  "documents": [
    {
      "id": 4,
      "user_id": "student@example.com",
      "title": "Cell biology notes",
      "type": "text",
      "url": null,
      "created_at": "2026-01-01T09:00:00.000Z",
      "updated_at": "2026-01-01T09:00:00.000Z"
    }
  ]
}
```

### POST /api/documents

Creates a document. `user_id` and `title` are required; `content` defaults to an empty string, `type` to `text` and `url` to null.

Request body:
```json
{
  "user_id": "student@example.com",
  "title": "Cell biology notes",
  "content": "Document text...",
  "type": "text"
}
```

Response:
```json
{ "success": true, "document_id": 4 }
```

### GET /api/documents/[id]

Returns one document with all its columns, including `content`. Returns 404 if it does not exist.

Response:
```json
{
  "document": {
    "id": 4,
    "user_id": "student@example.com",
    "title": "Cell biology notes",
    "content": "Document text...",
    "type": "text",
    "url": null,
    "created_at": "2026-01-01T09:00:00.000Z",
    "updated_at": "2026-01-01T09:00:00.000Z"
  }
}
```

### PUT /api/documents/[id]

Updates the title, the content, or both. A field you leave out keeps its value. Returns 404 if the document does not exist.

Request body:
```json
{ "title": "Updated title", "content": "Updated content..." }
```

Response:
```json
{ "success": true, "message": "Document updated successfully" }
```

### DELETE /api/documents/[id]?user_id=...

Deletes the document if it belongs to `user_id`, along with its chat messages, flashcards, quizzes and summaries. `user_id` is required. The route returns success even when nothing matched.

Response:
```json
{ "success": true }
```

## Timetables

Saved timetables and their sessions, stored in `timetables` and `timetable_sessions`.

### GET /api/timetables?user_id=...

Lists a user's timetables with their sessions, most recently updated first. `user_id` is required.

Response:
```json
{
  "timetables": [
    {
      "id": 2,
      "user_id": "student@example.com",
      "title": "My Timetable",
      "created_at": "2026-01-01T09:00:00.000Z",
      "updated_at": "2026-01-01T09:00:00.000Z",
      "sessions": [
        {
          "id": 9,
          "timetable_id": 2,
          "day": "Monday",
          "time": "9:00 AM - 10:30 AM",
          "subject": "Math",
          "topic": "Algebra",
          "duration": 90
        }
      ]
    }
  ]
}
```

### POST /api/timetables

Saves a timetable and its sessions. `user_id` is required. `title` defaults to `My Timetable`. Sessions without a `day`, `time` and `subject` string are skipped.

Request body:
```json
{
  "user_id": "student@example.com",
  "title": "My Timetable",
  "sessions": [
    { "day": "Monday", "time": "9:00 AM - 10:30 AM", "subject": "Math", "topic": "Algebra", "duration": 90 }
  ]
}
```

Response:
```json
{ "success": true, "timetable_id": 2 }
```

## Career Connect

Jobs a user has saved, stored in `saved_jobs`.

### GET /api/jobs/saved?user_id=...

Lists a user's saved jobs, newest first. `user_id` is required.

Response:
```json
{
  "jobs": [
    {
      "id": 7,
      "user_id": "student@example.com",
      "job_title": "Software Engineer",
      "company": "Tech Corp",
      "location": "Cape Town",
      "job_type": "Full-time",
      "description": "Job description...",
      "url": "https://example.com/job/7",
      "saved_at": "2026-01-01T09:00:00.000Z"
    }
  ]
}
```

### POST /api/jobs/saved

Saves a job. `user_id`, `job_title` and `company` are required; the other fields default to empty strings.

Request body:
```json
{
  "user_id": "student@example.com",
  "job_title": "Software Engineer",
  "company": "Tech Corp",
  "location": "Cape Town",
  "job_type": "Full-time",
  "description": "Job description...",
  "url": "https://example.com/job/7"
}
```

Response:
```json
{ "success": true, "job_id": 7 }
```

### DELETE /api/jobs/saved/[id]?user_id=...

Deletes the saved job if it belongs to `user_id`. `user_id` is required. Returns success even when nothing matched.

Response:
```json
{ "success": true }
```

## Sign-in

Only Google sign-in has a server route.

### /api/auth/[...nextauth]

NextAuth handles Google sign-in here (callback URL `/api/auth/callback/google`). It needs `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_URL` and `NEXTAUTH_SECRET`; see `GOOGLE_OAUTH_SETUP.md`.

There are no register or login API routes. Email sign-up and login happen in the browser, in `contexts/auth-context.jsx` and the login and signup pages, and accounts are kept in the browser's local storage.
