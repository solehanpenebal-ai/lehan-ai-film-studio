# Cloudflare hosting note — Lehan Studio V2

Cloudflare is no longer the primary database or application API for Lehan Studio V2.

The application now uses:
- Firebase Authentication for Google sign-in.
- Cloud Firestore as the primary persistent workspace database.
- Firestore Security Rules for per-user data access.

Cloudflare may optionally serve the built static frontend through the Worker assets binding. The Worker does not read or write workspace data and does not require a D1 database.

For the required database setup, follow [Firebase Firestore setup](FIREBASE_SETUP.md).

If using Cloudflare only for static hosting:
1. Build the frontend with `npm run build`.
2. Deploy the static Worker with `npm run deploy`.
3. Add the deployed hostname to Firebase Authentication → Settings → Authorized domains.

Do not provision or migrate a Cloudflare D1 database for this application.
