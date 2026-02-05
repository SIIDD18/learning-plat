import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { firebaseDb, firebaseStorage } from "@/hooks/use-firebase";
import { z } from "zod";

const LessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  fileUrl: z.string().url(),
  fileType: z.enum(["video", "pdf"]),
  uploadedBy: z.string(),
  createdAt: z.any().optional(),
});

export type FirebaseLesson = z.infer<typeof LessonSchema>;

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useLessonsFirebase() {
  return useQuery({
    queryKey: ["firebase", "lessons"],
    queryFn: async () => {
      const db = firebaseDb();
      const q = query(collection(db, "lessons"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);

      const lessons: DocumentData[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return parseWithLogging(z.array(LessonSchema), lessons, "firebase.lessons.list");
    },
  });
}

export function useCreateLessonFirebase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title: string; file: File; uploadedBy: string }) => {
      const storage = firebaseStorage();
      const db = firebaseDb();

      const ext = input.file.name.split(".").pop()?.toLowerCase() || "file";
      const fileType =
        input.file.type.includes("pdf") || ext === "pdf"
          ? ("pdf" as const)
          : ("video" as const);

      const safeName = input.file.name.replace(/[^\w.\-() ]+/g, "_");
      const key = `lessons/${Date.now()}_${safeName}`;
      const storageRef = ref(storage, key);

      const task = uploadBytesResumable(storageRef, input.file);
      await new Promise<void>((resolve, reject) => {
        task.on(
          "state_changed",
          () => {},
          (err) => reject(err),
          () => resolve(),
        );
      });

      const fileUrl = await getDownloadURL(storageRef);

      const docRef = await addDoc(collection(db, "lessons"), {
        title: input.title.trim(),
        fileUrl,
        fileType,
        uploadedBy: input.uploadedBy,
        createdAt: serverTimestamp(),
      });

      return {
        id: docRef.id,
        title: input.title.trim(),
        fileUrl,
        fileType,
        uploadedBy: input.uploadedBy,
      } satisfies Omit<FirebaseLesson, "createdAt">;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["firebase", "lessons"] });
    },
  });
}
