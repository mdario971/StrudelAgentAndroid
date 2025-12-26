import type { Express } from "express";
import { createServer, type Server } from "node:http";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

const STRUDEL_SYSTEM_PROMPT = `You are an expert in Strudel, a live coding music environment. Generate Strudel code based on user prompts.

Strudel Basics:
- s("bd sd bd sd") - plays drum samples (bd=kick, sd=snare, hh=hihat, cp=clap, oh=openhat)
- note("c4 e4 g4").sound("sawtooth") - plays notes with synth sounds (sine, triangle, sawtooth, square)
- stack() - layers multiple patterns together
- .slow(2) / .fast(2) - tempo modifiers
- .gain(0.5) - volume (0-1)
- .room(0.5) - reverb effect
- .lpf(800) - low pass filter
- .delay(0.5) - delay effect
- .pan(-1 to 1) - stereo panning
- * operator for repetition: s("hh*8") plays 8 times per cycle
- ~ for rests: s("bd ~ sd ~")

Output ONLY valid Strudel code without explanations, markdown, or code blocks. The code should be ready to run directly in Strudel.`;

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/generate", async (req, res) => {
    try {
      const { prompt } = req.body;

      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 1024,
        system: STRUDEL_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Generate Strudel code for: ${prompt}`,
          },
        ],
      });

      const content = message.content[0];
      const code = content.type === "text" ? content.text.trim() : "";

      res.json({ code });
    } catch (error) {
      console.error("Error generating code:", error);
      res.status(500).json({ error: "Failed to generate code" });
    }
  });

  app.post("/api/modify", async (req, res) => {
    try {
      const { currentCode, prompt } = req.body;

      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 1024,
        system: STRUDEL_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Current Strudel code:\n${currentCode || "// Empty"}\n\nModify or enhance the code to: ${prompt}\n\nOutput only the complete modified Strudel code.`,
          },
        ],
      });

      const content = message.content[0];
      const code = content.type === "text" ? content.text.trim() : "";

      res.json({ code });
    } catch (error) {
      console.error("Error modifying code:", error);
      res.status(500).json({ error: "Failed to modify code" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
