import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type LessonCompletionResponse } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useMyCompletionsApi() {
  return useQuery({
    queryKey: [api.completions.listMine.path],
    queryFn: async () => {
      const res = await fetch(api.completions.listMine.path, { credentials: "include" });
      if (res.status === 401) {
        const err = parseWithLogging(api.completions.listMine.responses[401], await res.json(), "completions.listMine.401");
        throw new Error(err.message);
      }
      if (!res.ok) throw new Error("Failed to fetch completions");
      const data = await res.json();
      return parseWithLogging(api.completions.listMine.responses[200], data, "completions.listMine.200");
    },
  });
}

export function useMarkCompletedApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { userId: string; lessonId: string; completed: boolean }) => {
      const validated = api.completions.markCompleted.input.parse(input);
      const url = buildUrl(api.completions.markCompleted.path, { lessonId: validated.lessonId });

      const res = await fetch(url, {
        method: api.completions.markCompleted.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(api.completions.markCompleted.responses[400], await res.json(), "completions.markCompleted.400");
          throw new Error(err.message);
        }
        if (res.status === 404) {
          const err = parseWithLogging(api.completions.markCompleted.responses[404], await res.json(), "completions.markCompleted.404");
          throw new Error(err.message);
        }
        throw new Error("Failed to mark completion");
      }

      const data = await res.json();
      return parseWithLogging(api.completions.markCompleted.responses[200], data, "completions.markCompleted.200") as LessonCompletionResponse;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.completions.listMine.path] });
      qc.invalidateQueries({ queryKey: [api.lessons.list.path] });
    },
  });
}
