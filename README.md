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

The application now reads and writes workspace data directly to Firebase Firestore. Cloudflare D1 is no longer used for workspace persistence. Follow [Firebase setup](docs/FIREBASE_SETUP.md), create the Firestore database in Jakarta, enable Google Authentication, and publish `firestore.rules`.

The current Cloudflare Worker configuration is only for static app hosting. Alternatively, `firebase.json` is configured for Firebase Hosting.

## Remaining implementation

Complete Episode 2 20-clip storyline entry, editable clip/shot CRUD, prompt versioning and validation UI, render-job management, image/audio/video asset uploads, and verified generation-provider integrations remain future milestones.

See [architecture](docs/ARCHITECTURE.md) and [PUTRI TUJUH continuity rules](docs/PUTRI_TUJUH_CONTINUITY.md).
