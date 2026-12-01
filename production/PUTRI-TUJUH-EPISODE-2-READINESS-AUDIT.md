# PUTRI TUJUH — Episode 2 Production Readiness Audit

**Project:** PUTRI TUJUH — Legenda dari Dumai, Riau  
**Episode:** 02 — Pinangan dari Negeri Seberang  
**Repository:** `solehanpenebal-ai/lehan-ai-film-studio`  
**Main merge:** `b4d21956bc7dc35b57d9b9d76560db700284682e`  
**Deployment:** GitHub Pages deployment completed on 1 December 2026  
**Status:** PACKAGE / STATIC CI PASS; LOCAL VISUAL-ASSET, ANDROID IMPORT, PRODUCER APPROVAL, AND RENDER QC HOLD

## 1. Package structure — PASS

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
- The importer checks the three Episode 2 speaking-character voice presets against the active project's Master Character records before writing clip data.

## 3. Audio routing — PASS in application source

**Google Flow:** scene visuals, exact assigned character dialogue, scene ambience, action SFX, and Foley.

**CapCut:** one continuous master BGM, Charon narration, final mix, and replacement/correction of any failed generated dialogue or scene-audio takes.

- BGM is not generated separately per clip in Google Flow.
- Per-clip BGM text in the package is a draft cue map for the continuous CapCut master score, not approval to render music.
- The Master Audio Bible and all dialogue/narration lines remain draft material pending producer review.
- Episode 2 workflow is the default for Episode 2 onward unless a producer-approved episode addendum changes it.
- Do not invent motif, tempo, tonal center, instrumentation, historical ensemble claims, dialogue, or narration.

## 4. Importer safety — STATIC SOURCE PASS

The Episode Package importer checks:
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

## 5. Automated validation and deployment — PASS

- GitHub Actions Episode 2 package validator passed on the merged main code.
- Application JavaScript syntax check passed.
- GitHub Pages build and deployment completed successfully.
- App script cache-buster and service-worker cache version were updated so the PWA can retrieve the new application code.

## 6. Visual reference limitations — HOLD

- Reference Library images are stored in browser IndexedDB; the repository does not contain the user's live local image blobs.
- The latest Master Character Sheet composite, the Utusan green wardrobe crop, the approved Utusan face anchor, and the tepak-sirih/seven-combol boards must be present in the active app's Reference Library and manually attached in Google Flow.
- Keep the original approved Utusan face anchor as identity authority. Do not use the separate green solo portrait as a face anchor until identity match is approved.
- Repository inspection cannot verify image pixels or confirm import on the user's Android device.

## 7. Active workspace reconciliation — DO NOT RE-IMPORT

The latest prior on-device workspace check recorded the project **PUTRI TUJUH (Impor)** with 40 clips total: Episode 1 = 20 clips and Episode 2 = 20 clips. Preserve both episode sets. The Episode 2 JSON package is the production source/reference package, not an instruction to import a second copy into this already-populated workspace.

- Do not run Episode 2 import again.
- Do not delete, overwrite, renumber, or bulk-replace existing Episode 1 or Episode 2 clips.
- Before any future structural edit, export a fresh full-project backup and reconcile the exact clip IDs/content against the package.
- Make production prompt/audio corrections in the existing Episode 2 clip records only after backup and a clip-by-clip comparison.

## 8. Content-level preflight — STATIC PACKAGE PASS / CREATIVE APPROVAL OPEN

A fresh parse and content inspection of the main-branch JSON confirms:
- 20 sequential clips, each 10 seconds (200 seconds total).
- 9 dialogue clips, each assigned exactly one of the three approved speaking characters and voice presets.
- 20 Charon narration drafts, all marked for separate CapCut recording.
- 12 Ingredient-to-Video clips and 8 Frame-to-Frame clips; all 8 Frame-to-Frame clips contain a source-frame handoff.
- Required per-clip visual, shot, motion, lighting, transition, ambience, SFX, Foley, mix, BGM cue, narration, and render-method fields are populated.
- Wardrobe text locks are present for Utusan dark green/gold and Pangeran maroon/gold.
- Tepak remains closed through Clip 11; Clip 12 reveals exactly seven combol; Clip 13 isolates the largest filled combol; Clip 14 isolates six empty combol.
- Story order ends with the Utusan's return/report and the Pangeran's anger cliffhanger.

This is a structural/textual inspection only. It does not prove that the live app's 20 existing Episode 2 clips are byte-for-byte identical to this JSON package, that reference images are attached, or that generated video/audio is correct. Dialogue, narration, and music remain producer-approval drafts.

## 9. Android and render verification — NOT YET COMPLETED

- The new version is deployed to GitHub Pages, but the installed PWA on the Oppo Reno 14 5G has not been live-tested in this audit.
- The active project's exact character names, voice presets, local Reference Library images, and local persistence must be checked before production.
- Google Flow test rendering and post-render face/costume/prop/audio QC have not been performed.
- Do not batch-render until the required local references are attached, the dialogue/narration/audio direction is approved, and one representative test clip passes QC.

## 10. Release decision

**Episode 2 is a structurally validated production draft, and the app update is deployed. The workspace already contains 20 Episode 2 clips, so no repeat import is authorized. Episode 2 is not yet final-render-ready.**

Next gates:
1. make a fresh full backup from the Android app;
2. compare the 20 existing Episode 2 clip records against the main-branch JSON without overwriting them;
3. import the latest Master Character Sheet Revisi 02 crop, retain the approved Utusan face anchor, and import the tepak/seven-combol reference boards;
4. confirm exact local Master Character names and voice presets;
5. approve dialogue, Charon narration, and the Master Audio Bible;
6. render one test clip and complete face/costume/prop/audio QC;
7. proceed clip-by-clip, then batch only after the test passes.

**Episode 1 must remain unchanged.**
