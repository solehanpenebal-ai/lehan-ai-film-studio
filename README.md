# Lehan Studio V2

Mobile-first AI film production workspace built with React, TypeScript, Vite, and Cloudflare Workers.

## Current application scope

- Dashboard and responsive production navigation.
- PUTRI TUJUH project baseline starts at **Episode 2 — Pinangan dari Negeri Seberang**. Episode 1 is excluded from the rebuilt production workspace.
- Master Library starter records with locked character identity and Episode 2 costume decisions.
- Storyboard and prompt-production rule panels.
- Local browser cache plus a Cloudflare Worker API that reads/writes workspace snapshots to D1 when deployed and protected by Cloudflare Access.
- JSON workspace export.

## Local development

- Node.js 20+
- `npm install`
- `npm run dev`
- `npm run typecheck`
- `npm run build`

## Cloud persistence and deployment

The D1 persistence code is present, but it is **not live until Cloudflare resources are configured and the Worker is deployed**. Follow [Cloudflare setup](docs/CLOUDFLARE_SETUP.md). The app shows local-cache status when the cloud API is unavailable; it must show **CLOUD SYNC · CLOUDFLARE D1** after successful cloud read/write.

## Remaining implementation

R2 binary asset uploads, complete Episode 2 20-clip storyline entry, editable clip/shot CRUD, prompt versioning and validation UI, render-job management, and verified generation-provider integrations remain future milestones.

See [architecture](docs/ARCHITECTURE.md) and [PUTRI TUJUH continuity rules](docs/PUTRI_TUJUH_CONTINUITY.md).
