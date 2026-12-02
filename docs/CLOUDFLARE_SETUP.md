# Cloudflare deployment — Lehan Studio V2

The app uses Firebase Authentication (Google sign-in) and a Cloudflare Worker + D1 for durable workspace persistence. It is not live until the Firebase build variables are configured, the D1 migration is applied, and the Worker is deployed.

## 1. Firebase Authentication
1. Use the Firebase project Lehan Studio V2 (lehan-studio-v2).
2. In Firebase Console → Authentication → Sign-in method, enable Google and save the support email.
3. The Firebase Web SDK client configuration supplied for this project is connected in `src/firebase.ts`. These values are public client identifiers; do not put service-account JSON, private keys, or passwords in the frontend.
4. In Firebase Console → Authentication → Settings → Authorized domains, add the exact deployed app hostname (no protocol or URL path). For the configured Worker name and account subdomain, this is expected to be `lehan-studio.solehanpenebal.workers.dev`; confirm the final hostname in Cloudflare after deployment before adding it.
5. The frontend signs in with Google and sends the Firebase ID token as Authorization: Bearer <ID_TOKEN> on every /api/* request.

## 2. D1 database
The D1 database is named lehan-studio. Confirm that its ID in wrangler.toml belongs to the intended Cloudflare account before migrating. Do not point this Worker at a legacy app database.

## 3. Install and migrate
Run from the repository root:
```bash
npm install
npx wrangler d1 migrations apply lehan-studio --remote
```

## 4. Build and deploy
Set the Cloudflare build root directory to the repository root (not the legacy worker/ subdirectory), build command to npm run build, and output directory to dist if using a Pages build. For a Worker deployment, run:
```bash
npm run build
npx wrangler deploy
```
The Worker is named lehan-studio; workers_dev = true enables its workers.dev hostname after deployment.

## 5. Verify authentication and persistence
1. Open the deployed app and choose Lanjutkan dengan Google.
2. Confirm the app hostname is listed in Firebase Authorized domains if Google sign-in rejects the redirect.
3. Open /api/health while signed in; it should return the D1 health response. Unauthenticated API requests should return 401.
4. Create or edit workspace data, confirm the API reports a successful save, refresh, and confirm the same Google identity reads the saved workspace.

## Security and scope
- The Worker verifies Firebase ID tokens using Google's Secure Token public signing keys, checking issuer and audience against FIREBASE_PROJECT_ID.
- D1 snapshots are scoped by the verified Firebase email address.
- Never store Firebase service-account private keys or other provider secrets in browser code or workspace JSON.
- The current API persists workspace JSON (projects and master asset metadata). Binary image/audio/video uploads require a separate R2 bucket and signed upload endpoints; these are not included in this milestone.
- Browser localStorage is an offline cache only, not proof of cloud persistence.
