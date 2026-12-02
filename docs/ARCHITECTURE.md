# Lehan Studio V2 — Architecture Baseline

## Product scope
Lehan Studio is a film-production workspace, not a general-purpose video editor. The first production workspace is PUTRI TUJUH — Legenda dari Dumai, Riau.

## Application layers
1. PWA client: responsive React + TypeScript interface.
2. Application API: Cloudflare Worker endpoints; provider credentials remain server-side.
3. Relational data: Cloudflare D1 is the proposed primary metadata store.
4. Asset storage: Cloudflare R2 is the proposed store for uploaded reference images, audio, and production files.
5. AI adapters: provider-specific adapters for prompt assistance and generation workflow integrations. Google Flow integration must be verified against supported interfaces; do not assume an undocumented public API.
6. Export/import: versioned JSON packages for project portability and backups.

## Core domains
- Workspace and projects
- Seasons and episodes
- Master Bible and version history
- Characters, costumes, voices, environments, props
- Storyline, scenes, shots, clips, storyboard references
- Prompt versions and validation reports
- Render jobs and generated media references
- Audio assets and mix notes
- Audit events and backup manifests

## Data integrity rules
- Every production entity has a stable ID and timestamps.
- Master Bible revisions are immutable snapshots once published.
- A clip records the exact Master Bible revision used to generate its prompt.
- Prompt edits create a new version; they do not overwrite approved versions.
- Locked character identity and approved reference assets require an explicit revision workflow.
- Project exports include a schema version and checksums for packaged assets where feasible.
- Deletion of referenced master assets is blocked or requires a reviewed replacement.

## Initial implementation sequence
1. Responsive PWA shell and navigation.
2. Typed domain model and local development fixtures.
3. Project/episode CRUD.
4. Master Library and immutable Bible revisions.
5. Storyboard/clip manager.
6. Prompt composer and deterministic validator.
7. Worker API, D1 schema, R2 asset upload.
8. AI/provider integrations.
9. Backup, import/export, and deployment checks.

## Security baseline
- Never put API keys or provider secrets in browser code.
- Validate all API input at the Worker boundary.
- Enforce project-level authorization before reading or writing data.
- Use signed, time-limited upload/download URLs for private assets.
- Keep audit records for master revisions and destructive actions.

## Current status
The V2 branch contains a responsive production workspace UI, project creation, Master Library starter records, Episode 2 continuity rules, JSON export, a Cloudflare Worker API, a D1 workspace snapshot migration, and frontend autosave/read-back against the API with a local browser cache fallback. The Worker validates Cloudflare Access JWTs before scoping D1 snapshots to the verified email identity. This code is not deployed and the D1 database is not provisioned yet. R2 binary uploads, full Episode 2 storyline/clip CRUD, prompt versioning, render jobs, and provider integrations remain to be implemented.