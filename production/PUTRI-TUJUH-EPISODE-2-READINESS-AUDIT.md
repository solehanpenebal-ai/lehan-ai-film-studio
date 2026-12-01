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

## 7. Android and render verification — NOT YET COMPLETED

- The new version is deployed to GitHub Pages, but the installed PWA on the Oppo Reno 14 5G has not been live-tested in this audit.
- The active project's exact character names, existing Episode 2 clip count, local Reference Library images, and local persistence must be checked before importing.
- Google Flow test rendering and post-render face/costume/prop/audio QC have not been performed.
- If Episode 2 already contains clips, the importer will intentionally refuse a duplicate import. Do not delete existing clips manually; export a complete project backup first and reconcile the existing episode safely.

## 8. Release decision

**Episode 2 is a validated production draft and the application update is deployed. It is not yet final-render-ready.**

Next gates:
1. make a fresh full backup from the Android app;
2. confirm whether Episode 2 already has clips in the active workspace;
3. confirm exact local Master Character names and voice presets;
4. import and verify the required local visual references;
5. obtain producer approval for dialogue, Charon narration, and Master Audio Bible;
6. test the JSON import on Android and render one test clip;
7. complete post-render QC before batch production.

**Episode 1 must remain unchanged.**
