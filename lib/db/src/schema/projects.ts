import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  roomType: text("room_type").notNull(),
  style: text("style").notNull(),
  location: text("location").notNull(),
  year: integer("year").notNull(),
  heroImageUrl: text("hero_image_url").notNull(),
  galleryImageUrls: text("gallery_image_urls").array().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Project = typeof projectsTable.$inferSelect;
export type InsertProject = typeof projectsTable.$inferInsert;
