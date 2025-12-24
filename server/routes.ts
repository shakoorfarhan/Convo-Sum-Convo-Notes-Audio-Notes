import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { db } from "./db";
import { summaries } from "@shared/schema";

// Initialize Gemini client using the integration environment variables
const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all summaries
  app.get(api.summaries.list.path, async (req, res) => {
    const result = await storage.getSummaries();
    res.json(result);
  });

  // Get single summary
  app.get(api.summaries.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const summary = await storage.getSummary(id);
    if (!summary) {
      return res.status(404).json({ message: "Summary not found" });
    }
    res.json(summary);
  });

  // Create summary
  app.post(api.summaries.create.path, async (req, res) => {
    try {
      const { text, audioBase64 } = req.body;

      if (!text && !audioBase64) {
        return res.status(400).json({ message: "Either text or audio is required" });
      }

      let generatedSummary = "";
      let originalContent = text || "(Audio Content)";

      if (audioBase64) {
        // Handle Audio Summary
        // Remove data URI prefix if present (e.g., "data:audio/mp3;base64,")
        const cleanBase64 = audioBase64.replace(/^data:audio\/[a-z]+;base64,/, "");
        
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType: "audio/mp3", // Assuming mp3/wav common formats, Gemini is flexible
                    data: cleanBase64,
                  },
                },
                { text: "Summarize this audio recording into meaningful bullet points." },
              ],
            },
          ],
        });
        
        generatedSummary = response.response.text() || "Could not generate summary.";
      } else {
        // Handle Text Summary
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
            {
              role: "user",
              parts: [{ text: `Summarize the following conversation/text into meaningful bullet points:\n\n${text}` }],
            },
          ],
        });

        generatedSummary = response.response.text() || "Could not generate summary.";
      }

      const newSummary = await storage.createSummary({
        originalContent,
        summary: generatedSummary,
        inputType: audioBase64 ? "audio" : "text",
      });

      res.status(201).json(newSummary);
    } catch (error) {
      console.error("Summary generation error:", error);
      res.status(500).json({ message: "Failed to generate summary" });
    }
  });

  return httpServer;
}

// Seed data function
async function seedDatabase() {
  const existing = await storage.getSummaries();
  if (existing.length === 0) {
    await storage.createSummary({
      originalContent: "This is a sample conversation about project planning. We discussed the timeline, resources, and key milestones.",
      summary: "- Discussed project timeline\n- Identified key resources\n- Set milestones for Q1",
      inputType: "text",
    });
  }
}

// Call seed on startup (async, no await needed here as it's background)
seedDatabase().catch(console.error);
