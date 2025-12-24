
import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const summaries = pgTable("summaries", {
  id: serial("id").primaryKey(),
  originalContent: text("original_content").notNull(),
  summary: text("summary").notNull(),
  inputType: text("input_type").notNull(), // 'text' or 'audio'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSummarySchema = createInsertSchema(summaries).omit({
  id: true,
  createdAt: true,
});

export type Summary = typeof summaries.$inferSelect;
export type InsertSummary = z.infer<typeof insertSummarySchema>;

// Request types
export const createSummaryRequestSchema = z.object({
  text: z.string().optional(),
  audioBase64: z.string().optional(), // For audio input
});

export type CreateSummaryRequest = z.infer<typeof createSummaryRequestSchema>;
