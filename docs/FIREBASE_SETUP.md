# Firebase setup — Lehan Studio V2

This branch uses Firebase Authentication and Cloud Firestore for workspace persistence. Cloudflare Workers only serves the built frontend; the app does not use Cloudflare D1.

## 1. Firebase project

The current frontend configuration in `src/firebase.ts` points to Firebase project `lehan-studio-v2`. In Firebase Console, make sure you are working in that exact project.

1. Open Firebase Console and select `lehan-studio-v2`.
2. In Build → Authentication → Sign-in method, enable Google.
3. In Authentication → Settings → Authorized domains, add the exact deployed app hostname (for example, the current `*.workers.dev` hostname).
4. In Build → Firestore Database, create a database. Choose a region close to the users; choose carefully because the database location cannot be changed after creation.
5. Publish the repository's `firestore.rules` rules.

Do not use public read/write rules. The supplied rules allow a signed-in user to read and write only their own `users/{uid}/workspace/{workspaceId}` documents.

## 2. Cloudflare Workers Builds configuration

The repository files (`package.json`, `wrangler.toml`, `src/`, and `public/`) are at the repository root. There is no `worker/` subdirectory.

Set the connected Cloudflare Worker build configuration as follows:

- Production branch: `rebuild/v2-foundation`
- Root directory: leave blank (repository root)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

The earlier build error `Failed: root directory not found` is caused by setting Root directory to `worker`. Clear that value before retrying.

The `wrangler.toml` file points to `src/worker.ts` and publishes the Vite build output from `dist/`. Keep the Worker name in `wrangler.toml` aligned with the intended Cloudflare Worker before deploying; changing it can create a separate Worker rather than update an existing one.

## 3. Verify the deployed application

1. Open the deployed hostname.
2. Sign in with the Google account authorized for this Firebase project.
3. Confirm the Dashboard shows `CLOUD SYNC · FIRESTORE` after the first successful read/write.
4. Create or update a project, refresh the page, and confirm the change remains.
5. Open the same app on another device/browser and sign in with the same Google account to confirm cross-device persistence.

If the app shows `LOCAL CACHE` or `FIRESTORE BELUM TERHUBUNG`, cloud persistence has not been verified. Check the browser console and Firebase Authentication/Firestore configuration.

## 4. Important distinction: Cloudflare D1 vs Firebase Firestore

The D1 database created in Cloudflare is a separate product and is not connected to this branch's workspace code. Do not enter Firebase settings or credentials into D1, and do not assume that creating a D1 database enables Firestore. This version uses Firebase Firestore directly from the authenticated frontend.

## 5. Security

- Never commit service-account JSON, private keys, Firebase Admin credentials, or Cloudflare API tokens.
- Firebase web configuration in `src/firebase.ts` is client configuration, not an admin credential.
- Keep Firestore Security Rules owner-scoped and publish the rules before treating cloud storage as ready.
