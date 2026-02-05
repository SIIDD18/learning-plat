import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";

function getFirstZodError(err: z.ZodError) {
  const first = err.errors[0];
  return {
    message: first?.message ?? "Invalid request",
    field: first?.path?.join(".") || undefined,
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.get(api.lessons.list.path, async (_req, res) => {
    const lessons = await storage.listLessons();
    res.json(lessons);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const lesson = await storage.getLesson(String(req.params.id));
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    res.json(lesson);
  });

  app.post(api.lessons.create.path, async (req, res) => {
    try {
      const input = api.lessons.create.input.parse(req.body);
      const created = await storage.createLesson(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(getFirstZodError(err));
      }
      throw err;
    }
  });

  app.get(api.completions.listMine.path, async (req, res) => {
    const userId = String(req.query.userId || "").trim();
    if (!userId) {
      return res.status(401).json({ message: "Missing userId" });
    }

    const completions = await storage.listCompletionsForUser(userId);
    res.json(completions);
  });

  app.post(api.completions.markCompleted.path, async (req, res) => {
    try {
      const input = api.completions.markCompleted.input.parse(req.body);

      if (String(req.params.lessonId) !== String(input.lessonId)) {
        return res.status(400).json({
          message: "lessonId mismatch",
          field: "lessonId",
        });
      }

      const lesson = await storage.getLesson(String(input.lessonId));
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      const updated = await storage.setCompletion({
        userId: input.userId,
        lessonId: input.lessonId,
        completed: input.completed,
      });

      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(getFirstZodError(err));
      }
      throw err;
    }
  });

  return httpServer;
}
