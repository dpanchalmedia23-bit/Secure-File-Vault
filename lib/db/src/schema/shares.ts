import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sharesTable = pgTable("shares", {
  id: text("id").primaryKey(),
  fileId: text("file_id").notNull(),
  sharedWith: text("shared_with").notNull(),
  sharedWithName: text("shared_with_name").notNull(),
  permission: text("permission").notNull().default("view"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertShareSchema = createInsertSchema(sharesTable).omit({ createdAt: true });
export type InsertShare = z.infer<typeof insertShareSchema>;
export type DbShare = typeof sharesTable.$inferSelect;
