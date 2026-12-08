# Setup

Study Hub is one Next.js project on Vercel. There is no Python backend, local AI model or second server to start.

## What you need

Node.js 22 or later, pnpm (`npm install -g pnpm`), and access to the Vercel project. Sign in to the Vercel CLI with `npx vercel login`.

## First run

```bash
pnpm install
npx vercel link
npx vercel env pull .env.local --yes
pnpm db:migrate
pnpm dev
```

`vercel link` connects this folder to the Vercel project. `vercel env pull` writes `.env.local` with the project's variables, including `DATABASE_URL` from Neon and a `VERCEL_OIDC_TOKEN` for AI Gateway. `pnpm db:migrate` creates the tables and prints `check reads true` for each migration.

Then open http://localhost:3000 and http://localhost:3000/api/health. Health returns `"status": "healthy"` with HTTP 200 when the database and AI Gateway are both set up.

## When the project has no database yet

Add Neon from the Vercel Marketplace, which creates the database and sets `DATABASE_URL` on the project:

```bash
npx vercel install neon
npx vercel env pull .env.local --yes
pnpm db:migrate
```

You can do the same from the Storage tab of the project in the Vercel dashboard.

## AI Gateway

The app calls models through Vercel AI Gateway with the AI SDK. On Vercel it signs in with the project's OIDC token, so no key is needed there. Locally, the `VERCEL_OIDC_TOKEN` from `vercel env pull` lasts 12 hours; pull again when it runs out, or create a key in the AI Gateway tab of the Vercel dashboard and set it as `AI_GATEWAY_API_KEY` in `.env.local`.

Set `AI_MODEL` to use a different model, for example `google/gemini-3-flash`. The default is `google/gemini-2.5-flash`.

## Google sign-in

Set `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. `GOOGLE_OAUTH_SETUP.md` covers creating the Google client.

## Troubleshooting

If health shows `"database": "not configured"`, `.env.local` has no `DATABASE_URL`; pull the env again. If it shows `"unreachable"`, the URL is set but Neon refused the connection, so check the database still exists in the Vercel dashboard.

If chat replies "the AI service could not answer just now", the AI Gateway token has expired or is missing. Pull the env again or set `AI_GATEWAY_API_KEY`. The server log shows the exact error.

If a PDF or image fails to save, it is probably over the 4.5 MB request limit of Vercel Functions (about 3 MB before base64 encoding).

Don't run `pnpm build` while `pnpm dev` is running; both write to `.next`.
