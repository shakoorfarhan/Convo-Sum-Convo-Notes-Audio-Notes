import { db } from "./db";
import { summaries, type InsertSummary, type Summary } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getSummaries(): Promise<Summary[]>;
  getSummary(id: number): Promise<Summary | undefined>;
  createSummary(summary: InsertSummary): Promise<Summary>;
}

export class DatabaseStorage implements IStorage {
  async getSummaries(): Promise<Summary[]> {
    return await db.select().from(summaries).orderBy(desc(summaries.createdAt));
  }

  async getSummary(id: number): Promise<Summary | undefined> {
    const [summary] = await db
      .select()
      .from(summaries)
      .where(eq(summaries.id, id));
    return summary;
  }

  async createSummary(insertSummary: InsertSummary): Promise<Summary> {
    const [summary] = await db
      .insert(summaries)
      .values(insertSummary)
      .returning();
    return summary;
  }
}

export const storage = new DatabaseStorage();
