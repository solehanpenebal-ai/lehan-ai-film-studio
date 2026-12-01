# Episode 2 — Production Readiness Audit

**Project:** PUTRI TUJUH — Legenda dari Dumai, Riau  
**Episode:** 2 — Pinangan dari Negeri Seberang  
**Audit type:** Repository package and prompt-engine static review  
**Audited branch:** docs/putri-tujuh-episode2-production-standard (PR #38)  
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


## 2B. Visual review of the 29 November 2026 backup reference images

A visual contact sheet was generated from all 34 embedded reference assets in the historical backup. Individual assets were opened for closer inspection where relevant.

### Character reference findings
- The backup includes individual approved character cards for Ratu Cik Sima, Pangeran Empang Kuala, Putri Pertama–Keenam, Mayang Sari, and Jin Hulu Sungai Umai.
- The Utusan Pangeran card (asset 31) is explicitly titled **"Utusan Pangeran — acuan wajah dan busana marun"** and depicts maroon/gold clothing. Its status is approved in that backup, but it conflicts with the producer's later explicit production decision that the Utusan wears dark green/gold. Treat it as a possible face/identity reference only, not as the Episode 2 costume reference.
- A separate asset showing the Utusan carrying the royal offering (asset 23) also depicts maroon clothing and is marked **Menunggu verifikasi**. It is not an approved green costume reference.
- The Master Character Sheet image (asset 14) is a low-resolution composite and marked **Menunggu verifikasi** in the backup. It cannot by itself certify fine facial/accessory details at render-reference quality.
- The backup does not contain an identifiable, separately approved dark-green/gold Utusan costume image. This remains a production blocker for a visual costume reference. Do not use the maroon costume card as a green outfit reference or recolor/alter the face card without producer approval.

### Tepak sirih findings
- Asset 4 (closed/open tepak sirih visual) and asset 32 (seven-combol arrangement) are both marked **Menunggu verifikasi** in the backup.
- The images visibly depict a traditional container and multiple small compartments, but this visual inspection of the compressed backup images does not establish the approved exact seven-combol contents at production detail. The Master Storyline controls the content rule: one largest combol contains pinang and gambir; the other six are empty.
- Before approval, create a single authoritative prop sheet showing exactly seven countable combol, one clearly containing pinang and gambir and six visibly empty, and verify that the same arrangement persists in all shots where the tepak is open.

### Location and environment findings
- The backup contains useful visual concepts for Istana Seri Bunga Tanjung exterior, its gate, balairung, kamar Ratu, garden, village, coastal mangrove, river/forest environments, and related landscape references.
- These assets are mostly marked **Menunggu verifikasi** or **Konsep**. They are concept references, not verified historical reconstructions. The exact palace geography, architecture, vegetation, travel route, and adat staging still need source/provenance review before being described as historically accurate.

## 2C. Master Storyline conflict — blocking narrative QA

The approved local project backup's Episode 2 `masterStoryline` and outline state:
- The Ratu's answer is that the eldest daughter must marry first.
- Mayang Sari cannot be directly proposed to ahead of her elder sisters.
- This is the reason for the refusal/answer and the trigger for the Pangeran's anger.

An earlier package revision did not fully surface the eldest-daughter-first rule and used a conflicting clip 15 label. That discrepancy has been corrected in the current PR branch; see the resolution immediately below.

**Resolution on PR #38:** the current Episode 2 package synopsis and `masterStoryline` explicitly include the eldest-daughter-first rule and its causal role. Clip 15 is titled **ADAT PUTRI TERTUA** and its shot is limited to Ratu Cik Sima and the Utusan; it no longer asks for the seven princesses to appear in that two-shot.

**Remaining verification:** compare the package against the full local Master Storyline and producer-approved source before rendering. Preserve this causal chain: one largest combol containing pinang/gambir and six empty combol → Ratu explains eldest-daughter-first custom → Mayang Sari cannot be directly proposed to → Utusan returns → Pangeran hears the answer and becomes angry. Repository text validation does not prove the live Android workspace has been updated.


## 2D. Prompt-engine change verification (PR branch only)

The PR branch now contains the following prompt-engine edits in `app.js`:
- Utusan Pangeran's green/gold costume lock applies to newly generated prompts for Episode 2 and all subsequent episodes; Episode 1 remains untouched.
- The wording explicitly says existing Episode 1 rendered assets are not to be changed or rerendered and that Master Character Sheet Revisi 02 is not modified.
- Google Flow's Episode 2 BGM fallback no longer assumes an already-approved motif, tempo, tonal center, instruments, or arrangement.
- The CapCut cue-sheet music fallback uses the same approval guard and recommends a single continuous approved master track for exact continuity.

A static source-string check on the PR branch confirms the new lock/fallback strings are present and the old unsafe music fallback strings are absent. This is **not** a JavaScript syntax test, GitHub Actions pass, Android runtime test, or live-site verification. The two successful PR workflow runs currently visible were created before the latest `app.js` change; no workflow run for the latest PR head SHA has yet been observed. Keep the PR unmerged until a fresh CI validation is available.

## 3. Canon checks visible in the package

- Pangeran Empang Kuala: maroon / burgundy with gold embroidery.
- Utusan Pangeran: dark green with gold embroidery from Episode 2 onward; Episode 1's rendered look is archived and unchanged.
- Ratu Cik Sima: maroon and gold; black sanggul and crown per established character continuity.
- Tepak sirih: exactly seven combol; one contains pinang and gambir; six are empty.
- Charon narration is separate from Google Flow and added in CapCut.
- Episode 2 character dialogue, if approved, uses Bahasa Melayu Pesisir and official character voice mapping.
- 16:9 Photorealistic Cinematic 3D.

## 4. Prompt-engine consistency issue

The app now applies the Episode 2 scene-audio workflow to Episode 2 and all subsequent episodes: approved character dialogue, BGM, ambience, SFX, Foley, mixing, and transitions are included in the scene-audio brief; Charon narration remains separate for CapCut. Episode 1 is an unchanged archive and is not used as the production template.

A code update has now been prepared on the PR branch to:
1. Apply the approved dark-green/gold Utusan costume text lock to Episode 2 and subsequent prompt generation, while explicitly preserving already-rendered Episode 1 assets and leaving Master Character Sheet Revisi 02 unchanged.
2. Remove unapproved motif/tempo/tonal-center/instrument assumptions from the Episode 2 prompt fallback. The fallback now requires an approved music brief and recommends one continuous CapCut master track for exact cross-render continuity.

This change affects newly generated prompts only. It does not migrate or overwrite the user's local browser workspace, existing storyboard records, rendered clips, or Reference Library images. The green costume image reference remains a manual Google Flow attachment requirement.

## 5. Readiness status

| Workstream | Status | Evidence / next action |
|---|---|---|
| 20-clip structure | PASS | JSON package validates |
| Clip titles/order/duration | PASS | Sequential 1–20, 10s each |
| Costume text locks | PARTIAL | Text is present; verify approved images manually |
| Character face references | HOLD | Inspect local Reference Library against Master Character Sheet |
| Character links / voice mapping | PARTIAL | Nine dialogue clips now declare the intended speakers; verify exact character IDs after import to the live Android workspace |
| Dialogue | HOLD — DRAFT READY | Nine clips now contain proposed Bahasa Melayu Pesisir lines and speaker mapping; producer approval and voice audition remain required |
| Narration | HOLD — DRAFT READY | 20/20 clips contain proposed concise narration for Charon; producer review and separate CapCut recording remain required |
| Music direction | HOLD — DRAFT READY | Master Audio Bible and 20 clip cues are drafted; approve motif, arrangement, and final continuous master track |
| Ambience / SFX / Foley | PARTIAL | 20/20 clips contain cues; review every cue against the final visible action and remove unsupported sounds |
| Google Flow image handoff | MANUAL | Attach correct images per clip |
| Android runtime | NOT VERIFIED | Needs live test on Oppo Reno 14 5G |
| Render quality | NOT STARTED | No final render QC evidence supplied |

## 6. Release rule

Do not mark Episode 2 as final-render-ready until every HOLD item affecting the relevant clip is resolved. A clip with no dialogue can pass dialogue QA only when the approved storyline confirms that no one speaks in that scene. A missing narration script is not a reason to invent one.

## 7. Safe next actions

1. Compare the complete Master Character Sheet Revisi 02 against local character records and approved reference images.
2. Audit the local Reference Library assets by character, prop, location, episode, source, and approval status.
3. Review and approve the draft Master Audio Bible, narration, and nine dialogue clips; revise any wording that departs from the full Master Storyline.
4. Verify local character IDs and manually attach approved face/costume references in Google Flow.
5. Run the pre-render gate on each of the 20 clips and inspect a first test render before batch rendering.
6. Manually attach correct reference images in Google Flow and inspect the first test render before batch rendering.
7. Preserve the existing backup files and do not test restore against the only live workspace copy.
