# Architecture — Lehan Studio V2

## Primary architecture

1. Frontend: React + TypeScript + Vite, optimized for mobile-first use.
2. Authentication: Firebase Authentication with Google sign-in.
3. Primary database: Cloud Firestore. Each authenticated user's workspace is stored at `users/{uid}/workspace/current`.
4. Security: Firestore Security Rules enforce owner-only access. Never enable public read/write rules.
5. Static hosting: Cloudflare Worker static assets or Firebase Hosting. Hosting does not own workspace data.
6. Binary assets: Firebase Storage is a future addition for reference images, audio, and video files.

## Workspace data model

The current workspace document contains:
- `projects[]`: project and episode metadata.
- `assets[]`: master character and production asset metadata.
- `updatedAt`: Firestore server timestamp.

Browser localStorage is only an offline fallback/cache. A successful Firestore read/write is required before the UI reports cloud synchronization.

## PUTRI TUJUH continuity

- The rebuilt production workspace begins at canonical Episode 2 — Pinangan dari Negeri Seberang.
- Episode 1 is excluded from the new continuity and must not be imported or used as a prompt reference.
- Master Character Sheet Revisi 02 and the Master Production Bible remain authoritative.
- Utusan Pangeran's Episode 2 costume is dark green.
- Narration is recorded/added separately during editing; Google Flow prompts focus on visuals and production sound design.

## Security

Firestore rules restrict workspace documents to the authenticated UID that owns the path. The Firebase web config is public client configuration; service-account credentials and private keys must never be placed in frontend code or committed to GitHub.

## Current implementation status

The V2 branch contains a responsive production workspace UI, Google authentication, Firestore direct read/write, owner-scoped Firestore rules, JSON export, and static hosting configuration. Firestore must still be created in the Firebase Console and the rules published before cloud persistence can be verified. Build/typecheck and deployment have not yet been verified in this environment.

Remaining milestones include complete Episode 2 20-clip storyline entry, editable clip/shot CRUD, prompt versioning and validation UI, render-job management, binary asset uploads, and verified generation-provider integrations.
