# PUTRI TUJUH — Episode 2 Production Readiness Audit

**Project:** PUTRI TUJUH — Legenda dari Dumai, Riau  
**Episode:** 02 — Pinangan dari Negeri Seberang  
**Working branch:** `production/putri-tujuh-episode2-ready`  
**Audit scope:** repository package, application import path, prompt routing, and production-control documents  
**Status:** CONTENT DRAFT / CI PENDING / VISUAL-ASSET HOLD / PRODUCER-APPROVAL HOLD

## 1. Package structure — source checks

- JSON package parses as UTF-8 JSON.
- Schema: `lehan-ai-film-studio-episode-package`, version 1.
- Exactly 20 clips, numbered 01–20, 10 seconds each; total runtime 200 seconds.
- Exact approved clip-title order is checked by `scripts/validate-episode2.mjs`.
- Each clip contains visual, shot, motion, lighting, transition, Charon narration, narration language, render method, BGM cue, ambience, SFX, Foley, and mix fields.
- 9 dialogue clips have one assigned on-screen speaker each.
- 20 narration passages are drafts for Charon, to be recorded separately in CapCut.
- 12 clips use Ingredient to Video; 8 use Frame-to-Frame with an explicit source-frame handoff.
- Tepak sirih remains closed through Clip 11; seven-combol reveal begins at Clip 12. One largest combol contains pinang and gambir; six smaller combol remain empty.
- Clip 18 is the Utusan's departure; Clip 19 is the return/report at Empang Kuala; Clip 20 is the Pangeran's anger cliffhanger.

## 2. Character, wardrobe, and voice locks

- Pangeran Empang Kuala: deep maroon/burgundy with gold embroidery; Alnilam.
- Utusan Pangeran: dark green with gold embroidery from Episode 2 onward; Rasalgethi. Episode 1 remains an untouched archive.
- Ratu Cik Sima: maroon/gold; Gacrux.
- Seven princesses retain their official identities, appearances, and voices; they are not added to Episode 2 scenes unless the storyboard explicitly requires them.
- Charon is voice-only and must not be rendered or lip-synced in Google Flow.
- The importer now checks the three Episode 2 speaking-character voice presets against the active project's Master Character records before it writes any clip data.

## 3. Audio routing — corrected in the working branch

**Google Flow:** scene visuals, exact assigned character dialogue, scene ambience, action SFX, and Foley.

**CapCut:** one continuous master BGM, Charon narration, final mix, and replacement/correction of any failed generated dialogue or scene-audio takes.

- BGM is not generated separately per clip in Google Flow.
- The per-clip BGM text in the package is a draft cue map for the continuous CapCut master score, not approval to render music.
- The Master Audio Bible and all dialogue/narration lines remain draft material pending producer review.
- Do not invent motif, tempo, tonal center, instrumentation, historical ensemble claims, dialogue, or narration.

## 4. Importer safety

The Episode Package importer remains additive and checks:
- exact package type and schema version;
- exactly 20 sequential clips and 10-second duration;
- required visual/audio metadata and Charon narration fields;
- valid render method and source frame for Frame-to-Frame clips;
- one voice-mapped speaker for every non-empty dialogue line;
- active project name includes PUTRI TUJUH;
- all character names resolve to active Master Character records;
- Ratu / Pangeran / Utusan voice presets match Gacrux / Alnilam / Rasalgethi;
- target episode has no existing clips, preventing duplicate or overwrite.

Episode 1 and other episode clips are not replaced by this import path.

## 5. Visual reference limitations — HOLD

- The application stores Reference Library images in browser IndexedDB; this repository does not contain the user's live local image blobs.
- The latest Master Character Sheet composite, the Utusan green wardrobe crop, the approved Utusan face anchor, and the tepak-sirih/seven-combol boards must be present in the active app's Reference Library and manually attached in Google Flow.
- Keep the original approved Utusan face anchor as identity authority. Do not use the separate green solo portrait as a face anchor until identity match is approved.
- Repository inspection cannot verify the actual image pixels or confirm they are imported on the user's Android device.

## 6. Runtime and deployment — NOT VERIFIED

- This branch is a proposed code/content update; it is not yet merged into `main` or confirmed deployed to GitHub Pages.
- Android PWA import and persistence on the Oppo Reno 14 5G have not been tested in this turn.
- Google Flow test rendering and post-render face/costume/prop/audio QC have not been performed.
- Do not batch-render or mark any clip READY TO RENDER until visual references are attached and the relevant producer approvals are recorded.

## 7. Release decision

**Episode 2 is structurally complete as a production draft, but is not final-render-ready.**

Next gates:
1. pass current-branch CI;
2. confirm local Master Character names and voice presets match the package;
3. import and verify the required local visual references;
4. obtain producer approval for dialogue, Charon narration, and Master Audio Bible;
5. test import on Android and render one test clip;
6. complete post-render QC before batch production.

**Episode 1 must remain unchanged.**
