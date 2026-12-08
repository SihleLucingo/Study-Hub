# Testing chat

Chat runs in the Next.js route handler at `app/api/chat/route.js`. It calls the model through Vercel AI Gateway and streams the answer back as plain text lines in the form `0:"chunk"\n`. There is no separate backend to start.

## Before you test

You need a linked Vercel project and a local `.env.local`:

```bash
pnpm install
npx vercel link
npx vercel env pull .env.local --yes
pnpm db:migrate
pnpm dev
```

`vercel env pull` writes `DATABASE_URL` and a `VERCEL_OIDC_TOKEN` that the AI Gateway accepts locally. The token expires after 12 hours; pull again when it does, or set `AI_GATEWAY_API_KEY` instead.

## 1. Check the health route

Open http://localhost:3000/api/health. It checks the database and the AI configuration without calling a model.

A working setup returns status 200:

```json
{
  "status": "healthy",
  "database": "connected",
  "ai": { "provider": "Vercel AI Gateway", "model": "google/gemini-2.5-flash", "auth": "configured" },
  "timestamp": "..."
}
```

Any other result returns status 503. `"database": "not configured"` means `DATABASE_URL` is missing, and `"unreachable"` means it is set but the connection failed. `"auth": "not configured"` means neither `AI_GATEWAY_API_KEY` nor `VERCEL_OIDC_TOKEN` is set. The model shown is `AI_MODEL` if you set it.

## 2. Send a message on the test page

Open http://localhost:3000/test-chat, type a message and press Enter. Your message shows on the right and the answer streams in on the left.

If the model call fails partway, the stream ends with "Sorry, the AI service could not answer just now. Please try again." The real error is in the terminal running `pnpm dev` (or in the Vercel function logs on a deployment), logged as `[api] chat stream:`.

## 3. Try the real chat pages

Open http://localhost:3000/chat/new, or open a document from the library and chat about it. Messages on a saved document go to `POST /api/chat/save` and load again from `GET /api/chat/history/[documentId]`.

## When it does not work

A 400 from `/api/chat` means the request had no `messages` array or no message text. Check what the page sends.

If health reports AI auth as configured but every answer fails, the OIDC token has probably expired. Run `npx vercel env pull .env.local --yes` again and restart `pnpm dev`.

If health reports the database as unreachable, check that the Neon integration is connected to the Vercel project and that you pulled env after connecting it.
