-- BOM Sentinel — D1 schema (apply with:
--   wrangler d1 execute bom_sentinel --remote --file=schema.sql )

CREATE TABLE IF NOT EXISTS leads (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        TEXT NOT NULL,            -- ISO8601 submission time
  email     TEXT NOT NULL,
  name      TEXT,
  company   TEXT,
  context   TEXT,                     -- free-text notes from the form
  bom_text  TEXT NOT NULL,            -- raw CSV as submitted
  bom_lines INTEGER,
  source    TEXT,                     -- referer
  ip_hash   TEXT,                     -- truncated salted hash, dedupe only
  status    TEXT DEFAULT 'new'        -- new | in_progress | delivered | converted | closed
);

CREATE TABLE IF NOT EXISTS events (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      TEXT NOT NULL,
  type    TEXT NOT NULL,              -- checkout_click | pricing_view
  plan    TEXT,                       -- audit49 | monitor29
  referer TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_ts  ON leads(ts);
CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts);
