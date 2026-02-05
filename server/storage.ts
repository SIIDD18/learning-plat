import { db } from "./db";
import { lessons, lessonCompletions } from "@shared/schema";
import type {
  CreateLessonRequest,
  LessonResponse,
  LessonsListResponse,
  LessonCompletionResponse,
} from "@shared/schema";
import { and, desc, eq } from "drizzle-orm";

export interface IStorage {
  listLessons(): Promise<LessonsListResponse>;
  getLesson(id: string): Promise<LessonResponse | undefined>;
  createLesson(input: CreateLessonRequest): Promise<LessonResponse>;

  listCompletionsForUser(userId: string): Promise<LessonCompletionResponse[]>;
  setCompletion(params: {
    userId: string;
    lessonId: string;
    completed: boolean;
  }): Promise<LessonCompletionResponse>;
}

export class DatabaseStorage implements IStorage {
  async listLessons(): Promise<LessonsListResponse> {
    return await db.select().from(lessons).orderBy(desc(lessons.createdAt));
  }

  async getLesson(id: string): Promise<LessonResponse | undefined> {
    const [row] = await db.select().from(lessons).where(eq(lessons.id, id));
    return row;
  }

  async createLesson(input: CreateLessonRequest): Promise<LessonResponse> {
    const [created] = await db.insert(lessons).values(input).returning();
    return created;
  }

  async listCompletionsForUser(
    userId: string,
  ): Promise<LessonCompletionResponse[]> {
    return await db
      .select()
      .from(lessonCompletions)
      .where(eq(lessonCompletions.userId, userId));
  }

  async setCompletion(params: {
    userId: string;
    lessonId: string;
    completed: boolean;
  }): Promise<LessonCompletionResponse> {
    const { userId, lessonId, completed } = params;

    const [existing] = await db
      .select()
      .from(lessonCompletions)
      .where(
        and(
          eq(lessonCompletions.userId, userId),
          eq(lessonCompletions.lessonId, lessonId),
        ),
      );

    if (!existing) {
      const [created] = await db
        .insert(lessonCompletions)
        .values({
          userId,
          lessonId,
          completed,
          completedAt: completed ? new Date() : null,
        })
        .returning();
      return created;
    }

    const [updated] = await db
      .update(lessonCompletions)
      .set({
        completed,
        completedAt: completed ? new Date() : null,
      })
      .where(eq(lessonCompletions.id, existing.id))
      .returning();

    return updated;
  }
}

export const storage = new DatabaseStorage();
