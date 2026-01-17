import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.chat.history.path, async (req, res) => {
    const history = await storage.getMessages();
    res.json(history.reverse()); // Reverse to show oldest first in chat
  });

  app.post(api.chat.send.path, async (req, res) => {
    try {
      const { message: userContent } = api.chat.send.input.parse(req.body);

      // Save user message
      await storage.createMessage({ role: "user", content: userContent });

      // Call Groq API
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) {
        // If no key, we can't call Groq. Return a helpful error.
        // For development, we might just echo back if we wanted, but let's stick to the plan.
        return res.status(500).json({ message: "GROQ_API_KEY is not set" });
      }

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            { role: "system", content: "You are an AI agent that thinks and acts." },
            { role: "user", content: userContent }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Groq API Error:", response.status, errorText);
        
        let errorMessage = "Failed to process chat request";
        if (response.status === 401) {
          errorMessage = "The Groq API key provided is invalid. Please check your secrets.";
        }
        
        return res.status(response.status).json({ message: errorMessage });
      }

      const data = await response.json();
      const aiContent = data.choices[0].message.content;

      // Save AI message
      const aiMessage = await storage.createMessage({ role: "assistant", content: aiContent });

      res.json({ message: aiMessage });

    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Failed to process chat request" });
    }
  });

  return httpServer;
}
