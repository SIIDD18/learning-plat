import { z } from "zod";

// Zod schemas for validation
export const insertLessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  fileUrl: z.string().url("Must be a valid URL"),
  fileType: z.string().min(1, "File type is required"),
  uploadedBy: z.string().min(1, "Uploaded by is required"),
});

export const insertLessonCompletionSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  lessonId: z.string().min(1, "Lesson ID is required"),
  completed: z.boolean().default(false),
});

// Firestore document types
export interface Lesson {
  id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface LessonCompletion {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt: Date | null;
}

// Request/Response types
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type InsertLessonCompletion = z.infer<typeof insertLessonCompletionSchema>;

export type CreateLessonRequest = InsertLesson;
export type LessonResponse = Lesson;
export type LessonsListResponse = Lesson[];

export type CreateCompletionRequest = InsertLessonCompletion;
export type ToggleCompletionRequest = {
  completed: boolean;
};

export type LessonCompletionResponse = LessonCompletion;
export type LessonCompletionsListResponse = LessonCompletion[];

