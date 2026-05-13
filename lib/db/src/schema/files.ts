import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const filesTable = pgTable("files", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  fileType: text("file_type").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull().default(0),
  folderId: text("folder_id"),
  status: text("status").notNull().default("draft"),
  tags: text("tags").array().notNull().default([]),
  uploadedBy: text("uploaded_by").notNull(),
  description: text("description"),
  version: integer("version").notNull().default(1),
  downloadUrl: text("download_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFileSchema = createInsertSchema(filesTable).omit({ createdAt: true, updatedAt: true });
export type InsertFile = z.infer<typeof insertFileSchema>;
export type DbFile = typeof filesTable.$inferSelect;
