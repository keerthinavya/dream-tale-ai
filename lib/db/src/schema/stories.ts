import { pgTable, text, serial, integer, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const storiesTable = pgTable("stories", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id")
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  universe: text("universe").notNull(),
  genre: text("genre").notNull().default("adventure"),
  mood: text("mood").notNull().default("exciting"),
  storyStyle: text("story_style").notNull().default("adventure"),
  wordLength: text("word_length").notNull().default("medium"),
  creativity: real("creativity").default(0.7),
  moralLesson: text("moral_lesson"),
  characterName: text("character_name"),
  language: text("language").default("en"),
  choices: text("choices"),
  illustrationUrl: text("illustration_url"),
  isFavorite: boolean("is_favorite").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(false),
  hideChildName: boolean("hide_child_name").notNull().default(false),
  readingProgress: integer("reading_progress").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStorySchema = createInsertSchema(storiesTable).omit({ id: true, createdAt: true });
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof storiesTable.$inferSelect;
