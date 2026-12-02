# Cloudflare deployment — Lehan Studio V2

This application uses a Cloudflare Worker + D1 for durable workspace persistence and Firebase Authentication for user sign-in. It is not live until Firebase is configured, the D1 migration is applied, and the Worker is deployed.

## 1. Firebase Authentication
1. Create a dedicated Firebase project for Lehan Studio V2.
2. In Firebase Console → Authentication → Sign-in method, enable the sign-in provider selected for the app (initially Email/Password).
3. Register a Web App in Project settings and copy its Firebase web configuration into the app's Vite environment variables. Never commit private service-account keys.
4. Copy the Firebase Project ID (not the web API key) into `FIREBASE_PROJECT_ID` in `wrangler.toml`.
5. The frontend must sign in with Firebase and send the Firebase ID token as `Authorization: Bearer <ID_TOKEN>` on every `/api/*` request.

## 2. D1 database
The dedicated D1 database is named `lehan-studio`. Its ID is configured in `wrangler.toml`. Do not point this Worker at the legacy app's database.

## 3. Install and migrate
Run from the repository root:
```bash
npm install
npx wrangler d1 migrations apply lehan-studio --remote
```

## 4. Build and deploy
Run from the repository root (not from the legacy `worker/` directory):
```bash
npm run build
npx wrangler deploy
```
The Worker name is `lehan-studio`; with `workers_dev = true`, its expected address is `https://lehan-studio.<account-subdomain>.workers.dev` after a successful deployment.

## 5. Verify authentication and persistence
1. Sign in to the app using Firebase Authentication.
2. Confirm the frontend sends a current Firebase ID token in the Authorization header.
3. Open `/api/health`; unauthenticated requests should return 401, authenticated requests should return the D1 health response.
4. Create or edit workspace data, confirm the API reports a successful save, refresh, and confirm the same Firebase identity reads the saved workspace.

## Security and scope
- The Worker verifies Firebase ID tokens using Google's Secure Token public signing keys, checking issuer and audience against `FIREBASE_PROJECT_ID`.
- D1 snapshots are scoped by the verified Firebase email address.
- Never store Firebase service-account private keys or other provider secrets in browser code or workspace JSON.
- The current API persists workspace JSON (projects and master asset metadata). Binary image/audio/video uploads require a separate R2 bucket and signed upload endpoints; these are not included in this milestone.
- Browser localStorage is an offline cache only, not proof of cloud persistence.
