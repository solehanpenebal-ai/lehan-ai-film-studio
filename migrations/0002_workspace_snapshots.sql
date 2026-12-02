CREATE TABLE IF NOT EXISTS workspace_snapshots (
  owner_email TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workspace_snapshots_updated
  ON workspace_snapshots(updated_at);
