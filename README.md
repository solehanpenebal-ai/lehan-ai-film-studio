# Lehan Studio V2

Mobile-first AI film production workspace built with React, TypeScript, Vite, and Firebase.

## Current application scope

- Dashboard and responsive production navigation.
- PUTRI TUJUH project baseline starts at **Episode 2 — Pinangan dari Negeri Seberang**. Episode 1 is excluded from the rebuilt production workspace.
- Master Library starter records with locked character identity and Episode 2 costume decisions.
- Storyboard and prompt-production rule panels.
- Firebase Authentication with Google sign-in.
- Cloud Firestore as the primary persistent workspace database, with browser localStorage as an offline fallback cache.
- JSON workspace export.

## Local development

- Node.js 20+
- `npm install`
- `npm run dev`
- `npm run typecheck`
- `npm run build`

## Firebase setup and deployment

The application reads and writes workspace data directly to Firebase Firestore. Cloudflare D1 is not used by this branch for workspace persistence. Follow [Firebase setup](docs/FIREBASE_SETUP.md), select the Firebase project configured in `src/firebase.ts`, enable Google Authentication, create Firestore in the region you choose, and publish `firestore.rules`.

The Cloudflare Worker is only the static app host. In Cloudflare Workers Builds, select branch `rebuild/v2-foundation`, leave Root directory blank (repository root), set Build command to `npm run build`, and Deploy command to `npx wrangler deploy`. The repository does not contain a `worker/` subdirectory; using that as Root directory causes `Failed: root directory not found`.

Alternatively, `firebase.json` is configured for Firebase Hosting.

## Remaining implementation

Complete Episode 2 20-clip storyline entry, editable clip/shot CRUD, prompt versioning and validation UI, render-job management, image/audio/video asset uploads, and verified generation-provider integrations remain future milestones.

See [architecture](docs/ARCHITECTURE.md) and [PUTRI TUJUH continuity rules](docs/PUTRI_TUJUH_CONTINUITY.md).
