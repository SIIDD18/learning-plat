import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateLessonInput } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useLessonsApi() {
  return useQuery({
    queryKey: [api.lessons.list.path],
    queryFn: async () => {
      const res = await fetch(api.lessons.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch lessons");
      const data = await res.json();
      return parseWithLogging(api.lessons.list.responses[200], data, "lessons.list");
    },
  });
}

export function useLessonApi(id: string) {
  return useQuery({
    queryKey: [api.lessons.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.lessons.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch lesson");
      const data = await res.json();
      return parseWithLogging(api.lessons.get.responses[200], data, "lessons.get");
    },
  });
}

export function useCreateLessonApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLessonInput) => {
      const validated = api.lessons.create.input.parse(input);
      const res = await fetch(api.lessons.create.path, {
        method: api.lessons.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(api.lessons.create.responses[400], await res.json(), "lessons.create.400");
          throw new Error(err.message);
        }
        throw new Error("Failed to create lesson");
      }
      const data = await res.json();
      return parseWithLogging(api.lessons.create.responses[201], data, "lessons.create.201");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [api.lessons.list.path] }),
  });
}
