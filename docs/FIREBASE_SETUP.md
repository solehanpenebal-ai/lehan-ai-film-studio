# Firebase Firestore setup — Lehan Studio V2

Firebase project: `lehan-studio-v2`.

The application uses:
- Firebase Authentication with Google sign-in.
- Cloud Firestore as the primary persistent workspace database.
- Cloudflare Workers only as an optional static-asset host; no workspace data is stored in Cloudflare D1.

## 1. Create the Firestore database
In Firebase Console → Build → Firestore Database:
1. Create a database using **Standard edition**.
2. Database ID: `(default)`.
3. Location: **asia-southeast2 (Jakarta)**. This is important because Firestore location cannot be changed after creation.
4. Choose **Production mode**.
5. Scheduled backups are optional and require the Blaze billing plan; leave them disabled for the Spark plan.
6. Finish database creation.

## 2. Publish Firestore security rules
After the database is created, open Firestore Database → Rules and publish the contents of the repository's `firestore.rules` file.

The rules allow an authenticated user to read/write only their own document path:
`users/{userId}/workspace/{workspaceId}`, where `userId` must equal the signed-in Firebase Authentication UID.

Do not use test mode or public read/write rules.

## 3. Enable Google Authentication
In Firebase Console → Authentication → Sign-in method:
1. Enable Google.
2. Save the support email.
3. In Authentication → Settings → Authorized domains, add the exact deployed app hostname.

## 4. Application configuration
The Firebase Web SDK configuration is in `src/firebase.ts`. The Firebase web config contains public client identifiers; it is not a service-account credential. Never add service-account JSON or private keys to the frontend.

## 5. Hosting
The repository includes `firebase.json` for optional Firebase Hosting. The existing Cloudflare Worker can also serve the built static app, but it no longer has a D1 database binding or workspace API.

Build:
```bash
npm install
npm run typecheck
npm run build
```

Optional Firebase Hosting deployment requires Firebase CLI authentication and:
```bash
firebase deploy --only hosting,firestore:rules
```

## 6. Verify persistence
1. Open the deployed app and sign in with Google.
2. Create or update a project.
3. Refresh the app while signed in with the same Google account.
4. Confirm the project remains and that Firestore shows a document under `users/{your-auth-uid}/workspace/current`.

The UI's **CLOUD SYNC · FIRESTORE** status is shown only after a successful Firestore read/write. If Firestore rules have not been published, the app falls back to local cache and reports the error in the browser console.

## Scope
This milestone persists project and master-asset metadata as a workspace document. Image, audio, and video binaries are not uploaded yet; those require Firebase Storage and explicit upload workflows.
