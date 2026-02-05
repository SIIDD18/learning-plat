import { z } from "zod";
import {
  lessons,
  lessonCompletions,
  insertLessonSchema,
  insertLessonCompletionSchema,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  lessons: {
    list: {
      method: "GET" as const,
      path: "/api/lessons",
      responses: {
        200: z.array(z.custom<typeof lessons.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/lessons/:id",
      responses: {
        200: z.custom<typeof lessons.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/lessons",
      input: insertLessonSchema,
      responses: {
        201: z.custom<typeof lessons.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  completions: {
    listMine: {
      method: "GET" as const,
      path: "/api/completions",
      responses: {
        200: z.array(z.custom<typeof lessonCompletions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    markCompleted: {
      method: "POST" as const,
      path: "/api/lessons/:lessonId/completion",
      input: insertLessonCompletionSchema.pick({
        userId: true,
        lessonId: true,
        completed: true,
      }),
      responses: {
        200: z.custom<typeof lessonCompletions.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type LessonsListResponse = z.infer<typeof api.lessons.list.responses[200]>;
export type LessonResponse = z.infer<typeof api.lessons.get.responses[200]>;
export type CreateLessonInput = z.infer<typeof api.lessons.create.input>;

export type LessonCompletionResponse = z.infer<
  typeof api.completions.markCompleted.responses[200]
>;
export type MyCompletionsResponse = z.infer<
  typeof api.completions.listMine.responses[200]
>;
