import { pgTable, serial, text, timestamp, varchar, index } from "drizzle-orm/pg-core";

export const savedDesignsTable = pgTable(
  "saved_designs",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    name: text("name").notNull(),
    prompt: text("prompt").notNull(),
    roomType: text("room_type"),
    style: text("style"),
    imageData: text("image_data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("IDX_saved_designs_user").on(table.userId, table.createdAt)],
);

export type SavedDesign = typeof savedDesignsTable.$inferSelect;
export type InsertSavedDesign = typeof savedDesignsTable.$inferInsert;
