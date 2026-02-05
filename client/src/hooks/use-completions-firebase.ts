import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { firebaseDb } from "@/hooks/use-firebase";
import { z } from "zod";

const CompletionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  lessonId: z.string(),
  completed: z.boolean(),
  completedAt: z.any().optional(),
});

export type FirebaseCompletion = z.infer<typeof CompletionSchema>;

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function completionDocId(userId: string, lessonId: string) {
  return `${userId}__${lessonId}`;
}

export function useMyCompletionsFirebase(userId?: string) {
  return useQuery({
    enabled: !!userId,
    queryKey: ["firebase", "completions", "mine", userId ?? "anon"],
    queryFn: async () => {
      if (!userId) return [];
      const db = firebaseDb();
      const q = query(collection(db, "lesson_completions"), where("userId", "==", userId));
      const snap = await getDocs(q);
      const rows: DocumentData[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return parseWithLogging(z.array(CompletionSchema), rows, "firebase.completions.listMine");
    },
  });
}

export function useUpsertCompletionFirebase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { userId: string; lessonId: string; completed: boolean }) => {
      const db = firebaseDb();
      const id = completionDocId(input.userId, input.lessonId);
      const refDoc = doc(db, "lesson_completions", id);

      await setDoc(
        refDoc,
        {
          userId: input.userId,
          lessonId: input.lessonId,
          completed: input.completed,
          completedAt: input.completed ? serverTimestamp() : null,
        },
        { merge: true },
      );

      return { id, ...input } satisfies Pick<FirebaseCompletion, "id" | "userId" | "lessonId" | "completed">;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["firebase", "completions", "mine", vars.userId] });
    },
  });
}
