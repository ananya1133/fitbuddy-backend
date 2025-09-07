import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertWorkoutSessionSchema, updateUserProfileSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // User profile routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json({ success: true, user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/users/:id/profile", async (req, res) => {
    try {
      const { id } = req.params;
      const profileData = updateUserProfileSchema.parse(req.body);
      const user = await storage.updateUserProfile(id, profileData);
      
      if (!user) {
        return res.status(404).json({ success: false, error: "User not found" });
      }
      
      res.json({ success: true, user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      
      if (!user) {
        return res.status(404).json({ success: false, error: "User not found" });
      }
      
      res.json({ success: true, user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  // Workout template routes
  app.get("/api/workout-templates", async (req, res) => {
    try {
      const templates = await storage.getWorkoutTemplates();
      res.json({ success: true, templates });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  app.get("/api/workout-templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.getWorkoutTemplate(id);
      
      if (!template) {
        return res.status(404).json({ success: false, error: "Template not found" });
      }
      
      res.json({ success: true, template });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  // Workout session routes
  app.post("/api/workout-sessions", async (req, res) => {
    try {
      const sessionData = insertWorkoutSessionSchema.extend({
        userId: z.string(),
      }).parse(req.body);
      
      const session = await storage.createWorkoutSession(sessionData);
      res.json({ success: true, session });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/workout-sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const session = await storage.updateWorkoutSession(id, updates);
      
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }
      
      res.json({ success: true, session });
    } catch (error) {
      res.status(400).json({ success: false, error: "Invalid data" });
    }
  });

  app.get("/api/workout-sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const session = await storage.getWorkoutSession(id);
      
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }
      
      res.json({ success: true, session });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  app.get("/api/users/:userId/workout-sessions", async (req, res) => {
    try {
      const { userId } = req.params;
      const sessions = await storage.getUserWorkoutSessions(userId);
      res.json({ success: true, sessions });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  // Daily affirmation route
  app.get("/api/daily-affirmation", async (req, res) => {
    try {
      const affirmation = await storage.getDailyAffirmation();
      res.json({ success: true, affirmation });
    } catch (error) {
      res.status(500).json({ success: false, error: "Server error" });
    }
  });

  // Spotify integration routes
  app.post("/api/spotify/authorize", async (req, res) => {
    try {
      const { code, userId } = req.body;
      
      // In a real implementation, exchange code for access/refresh tokens
      // For now, we'll simulate successful authorization
      res.json({ 
        success: true, 
        message: "Spotify authorization successful",
        // In real implementation, store tokens and return user data
      });
    } catch (error) {
      res.status(400).json({ success: false, error: "Authorization failed" });
    }
  });

  app.get("/api/spotify/player", async (req, res) => {
    try {
      // In a real implementation, get current playback state from Spotify API
      res.json({
        success: true,
        player: {
          isPlaying: false,
          track: null,
          device: null
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: "Failed to get player state" });
    }
  });

  app.post("/api/spotify/play", async (req, res) => {
    try {
      // In a real implementation, control Spotify playback
      res.json({ success: true, message: "Playback started" });
    } catch (error) {
      res.status(400).json({ success: false, error: "Failed to control playback" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
