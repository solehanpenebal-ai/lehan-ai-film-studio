import type { Clip, MasterBibleRevision, ValidationIssue } from "./production";

export interface ClipValidationContext {
  bible?: MasterBibleRevision;
  hasApprovedCharacterReferences: boolean;
  hasVisualPrompt: boolean;
  hasCameraDirection: boolean;
  hasAudioDirection: boolean;
}

export function validateClip(clip: Clip, context: ClipValidationContext): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!clip.title.trim()) {
    issues.push({ code: "CLIP_TITLE_REQUIRED", severity: "error", field: "title", message: "Judul klip wajib diisi." });
  }
  if (!Number.isFinite(clip.durationSeconds) || clip.durationSeconds <= 0) {
    issues.push({ code: "CLIP_DURATION_INVALID", severity: "error", field: "durationSeconds", message: "Durasi klip harus lebih besar dari nol." });
  }
  if (clip.characterIds.length > 0 && !context.hasApprovedCharacterReferences) {
    issues.push({ code: "CHARACTER_REFERENCE_MISSING", severity: "error", field: "characterIds", message: "Referensi karakter yang disetujui belum tersedia." });
  }
  if (!context.bible || context.bible.status !== "published") {
    issues.push({ code: "MASTER_BIBLE_NOT_PUBLISHED", severity: "error", field: "masterBibleRevisionId", message: "Klip harus terikat pada revisi Master Bible yang telah dipublikasikan." });
  } else if (clip.masterBibleRevisionId !== context.bible.id) {
    issues.push({ code: "MASTER_BIBLE_REVISION_MISMATCH", severity: "error", field: "masterBibleRevisionId", message: "Revisi Master Bible klip tidak cocok dengan revisi yang sedang divalidasi." });
  }
  if (!context.hasVisualPrompt) {
    issues.push({ code: "VISUAL_PROMPT_MISSING", severity: "error", field: "prompt", message: "Prompt visual belum tersedia." });
  }
  if (!context.hasCameraDirection) {
    issues.push({ code: "CAMERA_DIRECTION_MISSING", severity: "warning", field: "camera", message: "Arahan kamera belum ditentukan." });
  }
  if (!context.hasAudioDirection) {
    issues.push({ code: "AUDIO_DIRECTION_MISSING", severity: "warning", field: "audio", message: "Arahan audio dan sound design belum ditentukan." });
  }
  return issues;
}