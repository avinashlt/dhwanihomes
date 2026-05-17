import { pgTable, serial, text, timestamp, varchar, index } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const savedDesignsTable = pgTable(
  "saved_designs",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    prompt: text("prompt").notNull(),
    roomType: text("room_type"),
    style: text("style"),
    objectPath: text("object_path").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("IDX_saved_designs_user").on(table.userId, table.createdAt)],
);

export type SavedDesign = typeof savedDesignsTable.$inferSelect;
export type InsertSavedDesign = typeof savedDesignsTable.$inferInsert;
