# Episode 2 — Production Readiness Audit

**Project:** PUTRI TUJUH — Legenda dari Dumai, Riau  
**Episode:** 2 — Pinangan dari Negeri Seberang  
**Audit type:** Repository package and prompt-engine static review  
**Audited branch:** main  
**Result:** STRUCTURE PASS / CONTENT HOLD — NOT READY FOR FINAL RENDER

## 1. Package integrity

Audited file: `production/PUTRI-TUJUH-EPISODE-2-PACKAGE.json`

- JSON parses successfully.
- Episode number: 2.
- Episode title: Pinangan dari Negeri Seberang.
- Clip count: 20.
- Clip numbers: sequential 1–20.
- Duration: 10 seconds each.
- Total runtime: 200 seconds / 3 minutes 20 seconds.
- Clip titles match the approved 20-clip sequence in the package.
- Package production status is `planning`.

**Finding:** the imported project screenshots show 20 Episode 1 clips and 20 Episode 2 clips. That verifies the visible list structure only; it does not prove all local image references, character links, prompt text, or mobile persistence are correct.

## 2. Required content findings

### HOLD — dialogue and narrator scripts are empty
- All 20 package `dialogue` fields are empty.
- All 20 package `narration` fields are empty.
- All 20 package `voiceCharacterNames` arrays are empty.
- Do not invent dialogue or narration to fill these fields. They must be authored from the complete approved Master Storyline and reviewed before rendering.

### HOLD — music brief is not approved
- The package explicitly says the musical details are awaiting approved direction.
- The current prompt-engine fallback also instructs continuity of motif, tempo, tonal center, and instrumentation from a preceding clip.
- This is contradictory because no approved motif, tempo, tonal center, or instrumentation is recorded yet.
- Until a music brief is approved, prompts must say: continue the same approved Episode 2 musical identity once established; do not specify or invent musical details. For exact continuity across separate renders, use one approved continuous master track in CapCut.

### HOLD — visual references cannot be verified from repository
- Reference Library images are stored in the user's browser IndexedDB, not in this repository.
- Repository source confirms that the app does not transmit image files to Google Flow.
- The operator must manually attach the correct reference images before each render.
- The screenshots and repository cannot establish whether the 22 local images are the correct approved assets, nor verify face identity from those images.

### HOLD — exact Master Character Sheet details need direct comparison
- The repository package names the official character and voice mapping constraints.
- It does not include the complete Master Character Sheet Revisi 02 image/text contents.
- Do not invent exact facial features, costume ornaments, princess-specific details, or accessories beyond what is explicitly approved.


## 2A. Historical backup snapshot review (29 November 2026)

A personal Library backup named `PUTRI_TUJUH_BACKUP_REPAIRED_2026-11-29.json` was inspected as a historical snapshot. It is not assumed to be the current live Android workspace.

The snapshot reports:
- 2 projects, 24 character records, 21 clips, 34 Reference Library assets.
- 12 character assets, 11 marked **Disetujui sebagai acuan**, 22 assets marked **Menunggu verifikasi**, and 1 marked **Konsep**.
- Its embedded backup audit warns that in-memory project/character/clip counts differ from persisted counts; it reports 33 image references in one count and 24 persisted image references.
- The asset titled **Utusan Pangeran — acuan wajah dan busana marun** is marked approved in that snapshot. That image can serve as an identity/face anchor only if it is still the official face reference; it is not evidence of the approved green Episode 2 costume.
- The snapshot does not contain a separately approved dark-green-and-gold Utusan costume asset by title/status. The Episode 2 green costume reference must therefore be located in the current workspace and explicitly checked/approved, or created/attached from the producer's approved reference. Do not relabel the maroon image as a green costume reference.
- The tepak sirih reference and seven-combol layout reference are marked **Menunggu verifikasi** in that snapshot.
- The Master Character Sheet — Revisi 02 (salinan kerja), Master Environment Bible V3.0, Episode 2 storyboard, and several palace/environment assets are also marked **Menunggu verifikasi** in that snapshot.

**Interpretation:** this historical snapshot identifies a verification backlog, not proof that the same statuses remain in the current app. The live dashboard screenshot reports 22 reference images, which differs from the snapshot's 34 assets. Re-audit the current device library before changing any status or importing assets. Never overwrite the current local library with this historical backup.

## 3. Canon checks visible in the package

- Pangeran Empang Kuala: maroon / burgundy with gold embroidery.
- Utusan Pangeran: dark green with gold embroidery in Episode 2.
- Ratu Cik Sima: maroon and gold; black sanggul and crown per established character continuity.
- Tepak sirih: exactly seven combol; one contains pinang and gambir; six are empty.
- Charon narration is separate from Google Flow and added in CapCut.
- Episode 2 character dialogue, if approved, uses Bahasa Melayu Pesisir and official character voice mapping.
- 16:9 Photorealistic Cinematic 3D.

## 4. Prompt-engine consistency issue

The current `app.js` prompt engine contains two instructions that need a later code-level reconciliation:
1. Episode 2 audio workflow is explicitly enabled only for episode number 2.
2. Other episodes are described as silent visual-only footage.

This is an existing product workflow distinction. Do not silently assume the Episode 2 audio workflow will apply to Episode 3. The producer must decide the workflow for each later episode before its prompts are generated.

The current prompt builder also contains a fallback that references motif, tempo, tonal center, and instrumentation before the Episode 2 music brief is approved. Correct this fallback before treating generated prompts as final.

The Utusan costume logic in the current code is an Episode 2-specific override. The approved production continuity decision now states that dark green with gold embroidery is the intended Utusan costume continuity for Episode 2 and future episodes. A future code update must reconcile the character costume resolver and startup repair rules with this decision without rewriting Episode 1 assets or Master Character Sheet Revisi 02. Do not run an unreviewed migration against the user's local workspace.

## 5. Readiness status

| Workstream | Status | Evidence / next action |
|---|---|---|
| 20-clip structure | PASS | JSON package validates |
| Clip titles/order/duration | PASS | Sequential 1–20, 10s each |
| Costume text locks | PARTIAL | Text is present; verify approved images manually |
| Character face references | HOLD | Inspect local Reference Library against Master Character Sheet |
| Character links / voice mapping | HOLD | Confirm local character IDs and speaking assignments |
| Dialogue | HOLD | 20 fields empty; approve exact Malay Pesisir lines |
| Narration | HOLD | 20 fields empty; write/approve Charon scripts separately |
| Music direction | HOLD | Approve music brief; remove contradictory fallback |
| Ambience / SFX / Foley | PARTIAL | Cues exist; check each against visible action |
| Google Flow image handoff | MANUAL | Attach correct images per clip |
| Android runtime | NOT VERIFIED | Needs live test on Oppo Reno 14 5G |
| Render quality | NOT STARTED | No final render QC evidence supplied |

## 6. Release rule

Do not mark Episode 2 as final-render-ready until every HOLD item affecting the relevant clip is resolved. A clip with no dialogue can pass dialogue QA only when the approved storyline confirms that no one speaks in that scene. A missing narration script is not a reason to invent one.

## 7. Safe next actions

1. Compare the complete Master Character Sheet Revisi 02 against local character records and approved reference images.
2. Audit the local Reference Library assets by character, prop, location, episode, source, and approval status.
3. Reconcile the Episode 2 music fallback in the prompt engine.
4. Prepare dialogue and narration from the complete approved Episode 2 Master Storyline, then submit for producer approval.
5. Run the pre-render gate on each of the 20 clips.
6. Manually attach correct reference images in Google Flow and inspect the first test render before batch rendering.
7. Preserve the existing backup files and do not test restore against the only live workspace copy.
