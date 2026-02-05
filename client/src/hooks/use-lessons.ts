import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { firebaseDb } from "@/hooks/use-firebase";

export type Lesson = {
  id: string;
  title: string;
  fileUrl: string;
  fileType: "video" | "pdf";
  uploadedBy: string;
  createdAt?: unknown;
};

export type CreateLessonInput = {
  title: string;
  fileUrl: string;
  fileType: "video" | "pdf";
  uploadedBy: string;
};

export function useLessonsApi() {
  return useQuery({
    queryKey: ["lessons"],
    retry: false,
    queryFn: async () => {
      const db = firebaseDb();
      const q = query(collection(db, "lessons"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, "id">) })) as Lesson[];
    },
  });
}

export function useLessonApi(id: string) {
  return useQuery({
    queryKey: ["lessons", id],
    retry: false,
    queryFn: async () => {
      const db = firebaseDb();
      const ref = doc(db, "lessons", id);
      const snap = await getDoc(ref);
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<Lesson, "id">) } as Lesson;
    },
  });
}

export function useCreateLessonApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLessonInput) => {
      const db = firebaseDb();
      const created = await addDoc(collection(db, "lessons"), {
        ...input,
        createdAt: serverTimestamp(),
      });
      return created.id;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["lessons"] });
    },
  });
}
