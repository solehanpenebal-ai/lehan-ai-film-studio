# Audit Baseline — 30 November 2026

Repository: `solehanpenebal-ai/lehan-ai-film-studio`
Baseline branch: `main`
Audit/fix branch: `fix/utusan-episode2-costume-canon`

## Scope

Static source inspection of the main frontend, Cloudflare Worker, PWA service worker, reference library, narrator module, Google Drive backup module, and backup integrity guard. No production secrets, user device storage, Firebase account, Cloudflare dashboard, Google Drive account, or external generation-provider credentials were accessed.

## Existing modules confirmed in source

- Dashboard, project/workspace management, Master Bible and episode manager.
- Master Character records and continuity validation.
- Storyboard Director and visual-only Google Flow prompt builder.
- Separate CapCut audio cue-sheet generation.
- Master Reference Library backed by IndexedDB.
- Astra Companion using Firebase Authentication and a Cloudflare Worker.
- Narrator Studio using ElevenLabs TTS endpoints.
- Local backup/import and optional Google Drive backup/restore.
- PWA manifest and service worker.

## Findings

### High — persistence is device-local unless backup is configured

Project metadata is stored in browser localStorage. Reference images and generated narrator audio are stored in IndexedDB. Google Drive is an optional backup path, not a live multi-device database or real-time synchronization service.

**Risk:** clearing browser data, changing browser profile, or losing the device can remove the only current copy if a complete backup has not been made.

**Recommendation:** keep automatic/regular verified backups as a prerequisite before schema migrations or bulk edits. A future cloud database/sync layer should be designed separately; do not describe the current app as cloud-synced.

### High — restore operation is not fully atomic

The Google Drive restore bridge imports IndexedDB reference assets before saving the candidate project state to localStorage. If the project save then fails (for example, storage quota exhaustion), the project state remains unchanged but reference assets may already have been inserted or overwritten.

**Correction prepared on this audit branch:** the restore bridge now saves the candidate project state before importing reference assets, and restores the previous localStorage payload if the IndexedDB import fails. The reference-library import itself writes the prepared asset set in one IndexedDB transaction. This is compensating rollback, not a true cross-database atomic transaction; a forced browser/process termination between stores still needs a future staging/commit design.

### High — Utusan Pangeran Episode 2 costume regression

The baseline `main` branch contained automatic repair logic that forced Utusan Pangeran's Episode 1 and Episode 2 costumes to maroon. The explicit approved production decision is Episode 1 maroon and Episode 2 green. The general character repair action also treated green as a conflict for both episodes.

**Correction prepared on this audit branch:** the startup repair, structured-profile normalization, and explicit repair-all logic now validate Utusan Pangeran's costume by episode: Episode 1 maroon; Episode 2 green. The face, hair, and identity remain locked to the approved character reference. A small isolated test confirmed the migration preserves an already-green Episode 2 value and is idempotent on a second run.

### Medium — image handoff to Google Flow remains manual

The prompt builder explicitly states that image references are not transmitted to Google Flow. It provides a manual reference handoff and asks the operator to attach images before rendering.

**Implication:** a reference marked as saved in the app is not proof that it was attached to a Google Flow generation.

### Medium — Astra Companion receives structured text metadata, not image files

The companion packet includes character descriptions and boolean indicators for front/side/full-body reference availability. It does not transmit the actual IndexedDB image blobs to the Worker/OpenAI request.

**Implication:** the embedded assistant can reason over supplied character text but cannot visually inspect the original reference images through this request path.

### Medium — automatic video generation is not connected

The AI Engine interface labels Google Flow as a manual workflow and lists video providers as not connected. The current Worker routes cover chat and ElevenLabs voice operations, not video rendering.

### Medium — mobile/PWA and external integrations require live verification

Static source review cannot prove that the installed Android PWA, Firebase sign-in, Worker secrets/bindings, ElevenLabs account, Google OAuth consent, Drive backup, or offline cache all work in the user's current device/account.

## Static checks completed

- Main frontend source fetched and parsed successfully as JavaScript.
- Cloudflare Worker source fetched and parsed successfully as an ES module after adapting its default export for the parser.
- Key file references in `index.html` resolve to repository files.
- Worker configuration declares the expected Worker entry point and rate-limiter binding.
- Isolated startup-migration test confirmed an approved green Episode 2 costume is preserved and a second run makes no further changes.
- Isolated explicit repair-all test confirmed the green Episode 2 costume and existing face-reference value are preserved.
- Isolated restore-bridge tests confirmed a failed IndexedDB import restores the previous localStorage payload and leaves the active in-memory project unchanged; the success path completes the import and returns the restored project/asset counts.
- No destructive change was made to the baseline `main` branch.

## Not yet verified

- Actual deployed Pages/Worker versions and runtime health.
- Firebase project settings, allowed email, Worker secrets, and rate limiter binding.
- OpenAI and ElevenLabs live requests and billing/quotas.
- Google Drive OAuth and end-to-end backup/restore with the user's actual data.
- IndexedDB/localStorage contents on the Oppo Reno 14 5G.
- Full end-to-end UI testing on Android.

## Next safe work sequence

1. Review and merge the episode-specific Utusan Pangeran correction only after the branch diff is checked.
2. Build an atomic restore flow and test with a copy of a backup, never the only live copy.
3. Add a backup health check that reports the last verified backup and counts of projects, characters, clips, and reference assets.
4. Run authenticated live smoke tests for Firebase → Worker → OpenAI and Firebase → Worker → ElevenLabs.
5. Test PWA install/update/offline behavior on Android.
6. Only then proceed to broader AI Film Assistant V2 work and new integrations.

## Safety boundary

This audit does not claim that any live service or feature has passed production testing. No API keys, passwords, tokens, or private credentials should be committed to GitHub or pasted into chat.
