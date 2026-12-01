# PUTRI TUJUH — Episode 2 Production Readiness Audit

**Project:** PUTRI TUJUH — Legenda dari Dumai, Riau  
**Episode:** 2 — Pinangan dari Negeri Seberang  
**Audited source:** `production/PUTRI-TUJUH-EPISODE-2-PACKAGE.json`, `app.js`, Master Audio Bible, and historical workspace backup dated 29 November 2026  
**Branch:** `docs/putri-tujuh-episode2-production-standard` (PR #38)  
**Result:** STRUCTURE PASS / STORYLINE ALIGNMENT PASS / PRODUCTION HOLD — NOT READY FOR BATCH RENDER

## 1. Package and storyline integrity

- JSON package parses successfully.
- Episode number/title: 2 — Pinangan dari Negeri Seberang.
- Storyline status is `story_approved`; package production status remains `development-draft`.
- Exactly 20 clips, numbered 1–20, each 10 seconds; total runtime 200 seconds / 3 minutes 20 seconds.
- All 20 clip titles now match the recovered approved Episode 2 outline in the 29 November workspace backup.
- The package preserves the required causal sequence: Pangeran's command → tepak preparation → envoy's mandate and departure → journey and arrival → pinangan → tepak received → seven combol revealed → one largest combol with pinang/gambir and six empty combol → Ratu explains eldest-daughter-first custom → Utusan returns → reports to Pangeran → Pangeran becomes angry.
- Clips 02 and 11 now explicitly keep the tepak closed; the seven-combol reveal is reserved for Clip 12.
- Clips 18–20 are correctly separated: Utusan leaves (18), arrives and reports to Pangeran (19), Pangeran reacts in anger (20). Clip 18's shot was corrected to show only the departing Utusan, matching its visual description.
- Clip 15 shows only Ratu Cik Sima and Utusan Pangeran; it does not replace the adat explanation with a group shot of the seven princesses.

## 2. Dialogue, narration, and voice mapping

- Proposed Charon narration is populated in 20/20 clips. Narration remains a draft and must be reviewed before recording.
- Proposed Bahasa Melayu Pesisir dialogue is populated in 9 clips: 01, 03, 08, 09, 10, 15, 17, 19, and 20.
- Character voice presets from the historical project record: Ratu Cik Sima — Gacrux; Pangeran Empang Kuala — Alnilam; Utusan Pangeran — Rasalgethi; narrator — Charon.
- The app's safe package importer maps `characterNames` and `voiceCharacterNames` to the active project's own character IDs; it does not trust hard-coded IDs from another workspace. The prompt engine includes exact assigned dialogue, mapped speaker presets, ambience, SFX, Foley, BGM continuity cue, and the selected Ingredient/Frame-to-Video method. For Episode 2 onward, Google Flow generates assigned dialogue and scene sound only; Charon narration and the continuous master BGM are added in CapCut.
- The prompt engine now reads `voiceCharacterIds` for speaking-character voice mapping. Narrator Charon remains excluded from Google Flow and is recorded separately for CapCut. Speaker framing has been corrected on Clips 09, 10, and 17 so the assigned speaker's face is visible during the line; no dialogue line is paired with a shot that explicitly forbids lip-sync.
- The global PUTRI TUJUH Master Bible default and the one-time local migration were corrected: Episode 2 onward uses assigned character dialogue plus scene ambience/SFX/Foley in Google Flow; Charon narration and the continuous master BGM remain in CapCut. This removes the contradictory older all-silent rule from existing saved workspaces when the app next loads.
- All proposed lines are drafts, not producer-approved final dialogue. Perform a voice audition and timing check before final recording.

## 3. Audio, music, and sound design

- Proposed BGM cue is present in 20/20 clips.
- Ambience, SFX, Foley, and mixing instructions are populated in 20/20 clips.
- The Episode 2 Master Audio Bible is a draft and defines the reusable sound identity, dialogue hierarchy, narration workflow, per-clip cue map, and one continuous CapCut master music track.
- A separate `PUTRI-TUJUH-EPISODE-2-VOICE-AND-NARRATION-CUE-SHEET.md` now consolidates all 9 dialogue lines, speaker presets, and 20 Charon narration drafts for review.
- The instrument palette has been tightened against cultural sources: gambus, bebano, gedombak, and nafiri are listed for Riau in the Ministry of Education source; rebab and gong are treated as broader Bengkalis/Malay regional colours, not proof of one fixed royal ensemble. Serunai is not part of the default Riau score.
- No final composition, recorded stems, approved mix, or master music file has been produced or auditioned. The cue text is not equivalent to a completed score.
- Google Flow is instructed not to generate a separate BGM per clip. The `bgm` field is a musical direction cue; the final soundtrack requires one continuous approved master track in CapCut.

## 4. Character and costume verification

### Episode 2 on-screen cast
- Ratu Cik Sima — Gacrux; maroon/gold royal costume.
- Pangeran Empang Kuala — Alnilam; maroon/burgundy with gold embroidery, using the corrected maroon portrait rather than the old green panel on the composite poster.
- Utusan Pangeran — Rasalgethi; dark green with gold embroidery from Episode 2 onward. Episode 1's completed maroon renders remain archived and unchanged.

### Critical visual gate — Utusan green costume reference

The producer requested a wardrobe-only change on Master Character Sheet Revisi 02: Utusan Pangeran wears dark green with gold embroidery from Episode 2 onward; the Episode 1 maroon render remains archived and unchanged.

The latest Library file `Lembar Karakter Utama Putri Tujuh(1).png` (uploaded 1 December 2026, 08:05 WIB) has now been inspected. It visibly shows Ratu and Pangeran in maroon/gold, Utusan in dark green/gold, Jin in green/gold, the seven princesses and the established voice mapping. This supersedes the older 29 November embedded sheet in which the Utusan is maroon and Pangeran panel is green/black-green.

The composite Utusan panel appears broadly consistent with the previous Utusan face anchor on visual inspection, but a regenerated image cannot certify 100% identical facial identity. Keep the original approved face anchor as the identity authority; use the new composite panel only as the Episode 2 wardrobe reference. A separate Library image `Utusan Kesultanan Hijau Emas.png` was inspected but its face is not verified against the anchor; do not use it as a face reference or attach it to Google Flow without producer approval.

A non-generative crop of the Utusan panel has been prepared as `Utusan_Pangeran_Master_Sheet_Revisi02_Hijau_Episode2.png`; it is an exact crop of the latest composite sheet, with no face or costume repaint. The crop is available as a conversation file, but it has **not** been confirmed imported into the app's local Reference Library. The prompt engine therefore correctly keeps a manual-import/attachment blocker.

Required gate:
1. Import `Utusan_Pangeran_Master_Sheet_Revisi02_Hijau_Episode2.png` into the app's current Master Reference Library as the wardrobe reference.
2. Retain the original approved Utusan face anchor; use the new composite sheet's Utusan panel for wardrobe only.
3. Do not use the separate `Utusan Kesultanan Hijau Emas.png` portrait as identity reference until producer confirms face match.
4. Manually attach the relevant character and prop references to Google Flow.

## 5. Historical Reference Library snapshot (29 November 2026)

The inspected backup reports:
- 2 projects, 24 character records, 21 clips, and 34 reference assets.
- 11 reference assets marked **Disetujui sebagai acuan**, 22 marked **Menunggu verifikasi**, and 1 marked **Konsep**.
- The backup audit reports 33 image references in memory but 24 persisted image references, and warns that counts differ.
- The main PUTRI TUJUH project has 12 character records (11 visual characters plus narrator), 20 Episode 1 clip records, and an Episode 2 record with status `story_approved`; it does not contain the new Episode 2 production clips in that historical snapshot.
- The historical backup reports the composite Master Character Sheet Revisi 02 as **Menunggu verifikasi** in the Reference Library. The image supplied in this conversation shows Pangeran Empang Kuala in maroon; the earlier audit's claim that the Pangeran panel was green was incorrect and is withdrawn. Verify the live Library status and use the approved maroon Pangeran portrait as the controlling face/costume reference.
- Tepak sirih and seven-combol boards were visually inspected: the closed/opened vessel, exactly seven combol, one largest with pinang and gambir, and six smaller empty combol are clearly depicted. The historical workspace metadata still marks both assets **Menunggu verifikasi**; visual content passes, while producer approval, cultural authenticity review, and import into the current app library remain open.
- Several palace, gate, balairung, and environment references are also marked **Menunggu verifikasi** or **Konsep**.

This backup is a historical snapshot, not proof of current live Android state. Do not overwrite the current local library with it. Re-audit the live Reference Library after the user imports the package.

## 6. Application changes on PR #38

- Episode 1 is marked **Arsip** in the PUTRI TUJUH workflow; it is not deleted. Its existing clips, images, and renders are preserved.
- Episode 2 is selected as the default production workspace for PUTRI TUJUH.
- The Utusan costume override begins at Episode 2; Episode 1 maroon renders remain unchanged.
- The Episode 2 scene-audio workflow and prompt structure are used for Episode 2 and later episodes; Charon narration remains separate.
- Prompt voice mapping uses only explicitly assigned speaking characters.
- The prompt engine marks the green Episode 2 costume image as a blocker until a verified asset is saved in the live Reference Library; prompts also specify manual image attachment.
- The Episode 2 package importer is additive: it refuses to import if the destination episode already has clips, maps character names to local IDs, and does not replace other episodes.

These changes are on the PR branch only. They are not yet merged into the main branch or verified on the live Android app.

## 7. Current readiness matrix

| Workstream | Status | Evidence / remaining action |
|---|---|---|
| Storyline / 20-clip order | PASS | Aligned to recovered approved outline |
| Duration and numbering | PASS | 20 × 10 seconds = 200 seconds |
| Charon narration | DRAFT READY | 20/20 populated; consolidated cue sheet created; producer review and CapCut recording required |
| Character dialogue | DRAFT READY | 9 clips contain dialogue; consolidated voice cue sheet created; approve diction and audition voices |
| Voice mapping | STRUCTURE PASS | Presets match the historical project records; verify after import |
| Music direction | DRAFT READY | Master Audio Bible and 20 cue texts exist; no approved master score yet |
| Ambience / SFX / Foley / mix | STRUCTURE PASS | 20/20 populated; Flow handles scene sound, CapCut handles Charon narration/master BGM/final mix; cue-to-shot review still required |
| Ratu / Pangeran face references | PARTIAL | Historical backup marks their individual references approved; verify in live library |
| Utusan green costume reference | HOLD / LIBRARY FOUND | Latest composite Master Character Sheet is in ChatGPT Library; preserve original face anchor, import into app, and attach manually. Separate solo portrait is not approved as face reference |
| Tepak sirih / seven-combol prop | VISUAL CHECK PASS / IMPORT HOLD | Both reference boards visually show the correct vessel, seven combol, one filled with pinang/gambir and six empty; producer approval and app-library import remain |
| Palace / gate / balairung references | PARTIAL | Historical assets pending verification |
| Google Flow handoff | MANUAL | App does not upload reference images automatically; prompts now include dialogue/scene sound and render method. Twelve clips use Ingredient to Video and eight use Frame-to-Frame with a named source frame. |
| Android runtime / import | NOT VERIFIED | Must test on Oppo Reno 14 5G after importing |
| GitHub CI / JavaScript syntax | NOT VERIFIED | No current-head status or workflow run was returned by the available GitHub checks; source-level workflow conflict was corrected but not runtime-tested |
| Final render QC | NOT STARTED | Render one test clip only after visual gates pass |

## 8. Latest source-level corrections

- Global Master Bible language rules no longer state that all Episode 2 audio is silent or CapCut-only.
- The local migration now detects and replaces the obsolete all-silent Master Bible rule instead of reintroducing it.
- Utusan dark-green/gold wardrobe is explicitly repeated in Clips 01, 03, 04, 05, 07–12, and 15–19 where visible; Pangeran remains maroon.
- Clip 07 uses Ingredient to Video because Clip 06 is an empty palace establishing shot and contains no Utusan frame to continue from.
- Narration length is 10–15 words in all 20 clips, within the proposed 10–16-word pacing target.
- The revised Master Character Sheet image candidate has been generated with the Utusan in dark green/gold. It is not yet an approved identity reference: compare the face with the original Utusan anchor before using it, and do not treat image generation as proof of exact facial preservation.

## 9. Latest import-safety validation

- The Episode Package import preflight now rejects incomplete clip prompts/audio fields, non-Charon narration mapping, unknown render methods, Frame-to-Frame clips without a source frame, dialogue without exactly one assigned visible speaker, and voice mappings on silent clips. The current Episode 2 JSON passes these source-level checks (20/20 clips).

## 10. Master Storyline source comparison

- The latest 1 December 2026 workspace backup was opened and its Episode 2 `masterStoryline`, `outline`, and notes were read directly. The 20 package clip titles have now been restored to the exact approved outline wording, in the same order, and the automated validator asserts every title exactly. This corrects earlier editorial renaming of all 20 clip headings. The source outline confirms the fixed sequence from the Prince's command through the anger cliffhanger, and the notes explicitly lock 20 × 10 seconds, 16:9 photorealistic cinematic 3D, costume mapping, voice workflow, and seven-combol arrangement.

## 11. Automated validation and voice-preflight protection

- A GitHub Actions workflow `.github/workflows/episode2-validation.yml` and dependency-free Node validator `scripts/validate-episode2.mjs` have been added. They run `node --check app.js` and validate the Episode 2 JSON, clip timing, speaker assignments, wardrobe continuity, tepak/combol rules, and import voice-preflight guards. The workflow file is committed, but no completed workflow run has yet been returned by GitHub; do not mark CI as passed until a run result is visible.
- The app's import preflight now checks the active project's exact Master Voice presets before adding clips: Ratu Cik Sima—Gacrux; Pangeran Empang Kuala—Alnilam; Utusan Pangeran—Rasalgethi. Mismatch blocks import before workspace mutation.

## 12. Release gates

Do not mark Episode 2 as ready for batch rendering until:
1. The Utusan green costume candidate is compared against the original face anchor, approved, and saved in the live Reference Library.
2. Tepak sirih and exactly seven combol (one largest with pinang/gambir; six empty) are verified in the Reference Library.
3. Ratu, Pangeran, Utusan, and location references are attached manually in Google Flow for the relevant clips.
4. The producer approves the dialogue, narration, Master Audio Bible, and continuous master music direction.
5. The package is imported successfully into the live Android workspace and the prompt engine is tested on a sample clip.
6. The first test render passes face, costume, prop count, camera, dialogue/lip-sync, ambience, and mix review.

**Do not merge PR #38 while it remains draft, mergeable=false, and without a passing current-head validation.**
