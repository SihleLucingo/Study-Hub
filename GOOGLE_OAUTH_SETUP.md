# Google sign-in setup

Google sign-in runs through NextAuth at `/api/auth/[...nextauth]`. These steps create the Google credentials and set the variables it needs.

## Step 1: Create Google OAuth credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API"
   - Click "Enable"

## Step 2: Configure the OAuth consent screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Select "External" user type
3. Fill in the required fields:
   - App name: Study Hub
   - User support email: your-email@example.com
   - Developer contact email: your-email@example.com
4. Click "Save and Continue"
5. Skip scopes (click "Save and Continue")
6. Add test users if needed
7. Click "Save and Continue"

## Step 3: Create OAuth credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application"
4. Configure:
   - Name: Study Hub Web Client
   - Authorized JavaScript origins:
     - http://localhost:3000
   - Authorized redirect URIs:
     - http://localhost:3000/api/auth/callback/google
5. Click "Create"
6. Copy your **Client ID** and **Client Secret**

## Step 4: Set the environment variables

Sign-in needs four variables (names as in `.env.example`): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_URL` and `NEXTAUTH_SECRET`.

The simplest route is to add them to the Vercel project's environment variables and pull them down:

```bash
npx vercel env pull .env.local --yes
```

You can also put them straight into `.env.local` in the project root. Locally, `NEXTAUTH_URL` is `http://localhost:3000`. Never commit `.env.local`.

## Step 5: Restart the development server

Stop `pnpm dev` (Ctrl+C) and start it again, so Next.js reads the new values. The Google button on the login and signup pages should then work.

## Testing

1. Go to http://localhost:3000/signup or http://localhost:3000/login
2. Click "Sign up with Google" or "Continue with Google"
3. You'll be redirected to Google's login page
4. After successful login, you'll be redirected back to the app

## Troubleshooting

Most sign-in errors come from a URL or variable that does not match.

### Error: "redirect_uri_mismatch"
- Make sure the redirect URI in Google Console exactly matches: `http://localhost:3000/api/auth/callback/google`
- No trailing slashes

### Error: "invalid_client"
- Double-check your Client ID and Client Secret in `.env.local`
- Make sure there are no extra spaces

### Google Sign-In button not working
- Restart the development server after updating `.env.local`
- Clear browser cache and cookies
- Check browser console for errors

## Production deployment

For production, add your production domain to Google Console:
- Authorized JavaScript origins: https://your-domain.com
- Authorized redirect URIs: https://your-domain.com/api/auth/callback/google

Then set `NEXTAUTH_URL` to `https://your-domain.com` in the Vercel project's environment variables, along with `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `NEXTAUTH_SECRET`. Redeploy from git after any env change so the new values are picked up.

After Google sign-in, the browser keeps the user's email address as their id, and the API routes store documents, timetables and saved jobs against it. A local email sign-up gets a timestamp string as its id instead, so the two kinds of account never share data.
