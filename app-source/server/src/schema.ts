import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const journalEntries = sqliteTable("journal_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind", { enum: ["session", "lore", "party", "note"] }).notNull(),
  title: text("title").notNull(),
  dateText: text("date_text").notNull().default(""),
  body: text("body").notNull().default(""),
  extra: text("extra").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const diaryState = sqliteTable("diary_state", {
  id: integer("id").primaryKey(),
  theme: text("theme", { enum: ["pergamena", "cremisi", "nero"] })
    .notNull()
    .default("pergamena"),
  hpCurrent: integer("hp_current").notNull().default(60),
  hpMax: integer("hp_max").notNull().default(60),
  slots1: integer("slots1").notNull().default(4),
  slots2: integer("slots2").notNull().default(2),
  slots3: integer("slots3").notNull().default(0),
  slots4: integer("slots4").notNull().default(0),
  slots5: integer("slots5").notNull().default(0),
  hpTemp: integer("hp_temp").notNull().default(0),
  layOnHands: integer("lay_on_hands").notNull().default(25),
  channelDivinity: integer("channel_divinity").notNull().default(2),
  sketchJson: text("sketch_json").notNull().default("[]"),
  characterJson: text("character_json").notNull().default(""),
});
