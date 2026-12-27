DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  date_text TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  extra TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE diary_state (
  id INTEGER PRIMARY KEY,
  theme TEXT NOT NULL DEFAULT 'pergamena',
  hp_current INTEGER NOT NULL DEFAULT 60,
  hp_max INTEGER NOT NULL DEFAULT 60,
  slots1 INTEGER NOT NULL DEFAULT 4,
  slots2 INTEGER NOT NULL DEFAULT 2,
  lay_on_hands INTEGER NOT NULL DEFAULT 25,
  channel_divinity INTEGER NOT NULL DEFAULT 2,
  sketch_json TEXT NOT NULL DEFAULT '[]'
);
