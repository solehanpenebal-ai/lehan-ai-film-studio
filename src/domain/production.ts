export type EntityId = string;
export type ISODateTime = string;
export type ProductionStatus = "draft" | "in_review" | "approved" | "locked" | "archived";

export interface Project {
  id: EntityId;
  title: string;
  logline?: string;
  productionBibleId?: EntityId;
  status: ProductionStatus;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface Episode {
  id: EntityId;
  projectId: EntityId;
  number: number;
  title: string;
  synopsis?: string;
  status: ProductionStatus;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface MasterBibleRevision {
  id: EntityId;
  projectId: EntityId;
  version: number;
  status: "draft" | "published" | "superseded";
  content: Record<string, unknown>;
  publishedAt?: ISODateTime;
  createdAt: ISODateTime;
}

export interface Clip {
  id: EntityId;
  episodeId: EntityId;
  sequence: number;
  title: string;
  durationSeconds: number;
  aspectRatio: "16:9" | "9:16" | "1:1";
  masterBibleRevisionId?: EntityId;
  characterIds: EntityId[];
  referenceAssetIds: EntityId[];
  promptVersionId?: EntityId;
  status: ProductionStatus;
}

export interface PromptVersion {
  id: EntityId;
  clipId: EntityId;
  version: number;
  promptText: string;
  validation: ValidationIssue[];
  createdAt: ISODateTime;
}

export interface ValidationIssue {
  code: string;
  severity: "error" | "warning";
  message: string;
  field?: string;
}

export interface MasterAsset {
  id: EntityId;
  projectId: EntityId;
  kind: "character" | "costume" | "voice" | "environment" | "prop" | "image" | "audio" | "video";
  name: string;
  description?: string;
  locked: boolean;
  storageKey?: string;
  revision: number;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface AuditEvent {
  id: EntityId;
  projectId: EntityId;
  entityType: string;
  entityId: EntityId;
  action: "created" | "updated" | "approved" | "locked" | "unlocked" | "deleted" | "restored";
  summary: string;
  createdAt: ISODateTime;
}