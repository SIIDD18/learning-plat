import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  collection,
} from "firebase/firestore";
import { firebaseDb } from "@/hooks/use-firebase";

export type LessonCompletion = {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt?: unknown;
};

function completionDocId(userId: string, lessonId: string) {
  return `${userId}__${lessonId}`;
}

export function useMyCompletionsApi(userId?: string) {
  return useQuery({
    queryKey: ["completions", userId],
    enabled: !!userId,
    retry: false,
    queryFn: async () => {
      if (!userId) return [] as LessonCompletion[];
      const db = firebaseDb();
      const q = query(collection(db, "lesson_completions"), where("userId", "==", userId));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LessonCompletion, "id">) })) as LessonCompletion[];
    },
  });
}

export function useCompletionApi(userId: string | undefined, lessonId: string | undefined) {
  return useQuery({
    queryKey: ["completion", userId, lessonId],
    enabled: !!userId && !!lessonId,
    retry: false,
    queryFn: async () => {
      if (!userId || !lessonId) return null;
      const db = firebaseDb();
      const ref = doc(db, "lesson_completions", completionDocId(userId, lessonId));
      const snap = await getDoc(ref);
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<LessonCompletion, "id">) } as LessonCompletion;
    },
  });
}

export function useMarkCompletedApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { userId: string; lessonId: string; completed: boolean }) => {
      const db = firebaseDb();
      const id = completionDocId(input.userId, input.lessonId);
      await setDoc(
        doc(db, "lesson_completions", id),
        {
          userId: input.userId,
          lessonId: input.lessonId,
          completed: input.completed,
          completedAt: input.completed ? serverTimestamp() : null,
        },
        { merge: true },
      );
      return { ...input, id };
    },
    onSuccess: async (_data, vars) => {
      await qc.invalidateQueries({ queryKey: ["completions", vars.userId] });
      await qc.invalidateQueries({ queryKey: ["completion", vars.userId, vars.lessonId] });
    },
  });
}
