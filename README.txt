NexzoStudio License Frontend
================================

1. Extract this folder.
2. Upload the CONTENTS of this folder to the root of your GitHub repository connected to Vercel.
   The api/ folder already in your repository must be preserved (do not overwrite/delete it).
3. The API address is set in assets/config.js (a plain static site does not
   read VITE_ variables). Edit it there if it changes, then redeploy.
4. On Apsara, set ALLOWED_ORIGINS to your exact Vercel frontend origin:
   https://license-nexzo-studio-wtf-aot3.vercel.app
5. Open /login.html and sign in with an account.

Important backend notes:
- Your current Python backend has no Google OAuth endpoints. The Google button starts the Vercel route
  /api/auth/google, but a matching callback implementation must finish the login and create a frontend
  session before Google login can work.
- Registration currently returns no access token. The frontend therefore sends users to login after
  successful registration.
- Your current API has no dedicated license-list endpoint. The admin page supports creating and
  revoking keys, but does not pretend to show a complete license history.
- Secure your backend before production: GET /api/plugin/{pid} currently returns the full plugin
  object including licenseKeys without authentication. Change it to return only public fields.
- Keep JWT_SECRET, ADMIN_PASSWORD, TELEGRAM_BOT_TOKEN, and GOOGLE_CLIENT_SECRET private on Apsara.
- Set a persistent JWT_SECRET and ADMIN_PASSWORD in Apsara environment variables.
\n\nDesign update: refreshed responsive dark navy / electric blue interface. Existing API calls, form IDs, authentication flow and assets/config.js are preserved.\n