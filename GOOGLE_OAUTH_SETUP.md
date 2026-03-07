# Google Sign-In Setup Guide

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API"
   - Click "Enable"

## Step 2: Configure OAuth Consent Screen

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

## Step 3: Create OAuth Credentials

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

## Step 4: Update Environment Variables

1. Open `.env.local` in your project root
2. Replace the placeholder values:
   ```env
   GOOGLE_CLIENT_ID=your-actual-client-id-here
   GOOGLE_CLIENT_SECRET=your-actual-client-secret-here
   ```

## Step 5: Restart the Development Server

1. Stop the current server (Ctrl+C)
2. Run `.\START.bat` again
3. The Google Sign-In button should now work!

## Testing

1. Go to http://localhost:3000/signup or http://localhost:3000/login
2. Click "Sign up with Google" or "Continue with Google"
3. You'll be redirected to Google's login page
4. After successful login, you'll be redirected back to the app

## Troubleshooting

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

## Production Deployment

For production, add your production domain to Google Console:
- Authorized JavaScript origins: https://your-domain.com
- Authorized redirect URIs: https://your-domain.com/api/auth/callback/google

Update `.env.local` (or your hosting platform's environment variables):
```env
NEXTAUTH_URL=https://your-domain.com
```
