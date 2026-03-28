import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    where,
    type DocumentData,
} from "firebase/firestore";
import { firebaseDb } from "@/hooks/use-firebase";
import { z } from "zod";

const EnrollmentSchema = z.object({
    id: z.string(),
    userId: z.string(),
    lessonId: z.string(),
    enrolledAt: z.any().optional(),
    progress: z.number().default(0),
});

export type StudentEnrollment = z.infer<typeof EnrollmentSchema>;

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
    const result = schema.safeParse(data);
    if (!result.success) {
        console.error(`[Zod] ${label} validation failed:`, result.error.format());
        throw result.error;
    }
    return result.data;
}

/**
 * Hook to fetch all enrollments for a specific student
 */
export function useStudentEnrollments(userId: string | undefined) {
    return useQuery({
        queryKey: ["firebase", "enrollments", userId],
        queryFn: async () => {
            if (!userId) return [];

            const db = firebaseDb();
            const q = query(
                collection(db, "enrollments"),
                where("userId", "==", userId)
            );
            const snap = await getDocs(q);

            const enrollments: DocumentData[] = snap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
            }));

            return parseWithLogging(
                z.array(EnrollmentSchema),
                enrollments,
                "firebase.enrollments.list"
            );
        },
        enabled: !!userId,
    });
}

/**
 * Hook to check if a student is enrolled in a specific lesson
 */
export function useIsEnrolled(userId: string | undefined, lessonId: string | undefined) {
    return useQuery({
        queryKey: ["firebase", "enrollments", userId, lessonId],
        queryFn: async () => {
            if (!userId || !lessonId) return null;

            const db = firebaseDb();
            const q = query(
                collection(db, "enrollments"),
                where("userId", "==", userId),
                where("lessonId", "==", lessonId)
            );
            const snap = await getDocs(q);

            if (snap.empty) return null;

            const data = { id: snap.docs[0].id, ...snap.docs[0].data() };
            return parseWithLogging(EnrollmentSchema, data, "firebase.enrollment.check");
        },
        enabled: !!userId && !!lessonId,
    });
}

/**
 * Hook to enroll a student in a course
 */
export function useEnrollInCourse() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (input: { userId: string; lessonId: string }) => {
            const db = firebaseDb();

            const docRef = await addDoc(collection(db, "enrollments"), {
                userId: input.userId,
                lessonId: input.lessonId,
                enrolledAt: serverTimestamp(),
                progress: 0,
            });

            return {
                id: docRef.id,
                userId: input.userId,
                lessonId: input.lessonId,
                progress: 0,
            } satisfies Omit<StudentEnrollment, "enrolledAt">;
        },
        onSuccess: (_, variables) => {
            // Invalidate relevant queries
            qc.invalidateQueries({ queryKey: ["firebase", "enrollments", variables.userId] });
            qc.invalidateQueries({
                queryKey: ["firebase", "enrollments", variables.userId, variables.lessonId]
            });
        },
    });
}

/**
 * Hook to unenroll a student from a course
 */
export function useUnenrollFromCourse() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (input: { enrollmentId: string; userId: string; lessonId: string }) => {
            const db = firebaseDb();
            await deleteDoc(doc(db, "enrollments", input.enrollmentId));
            return input;
        },
        onSuccess: (variables) => {
            // Invalidate relevant queries
            qc.invalidateQueries({ queryKey: ["firebase", "enrollments", variables.userId] });
            qc.invalidateQueries({
                queryKey: ["firebase", "enrollments", variables.userId, variables.lessonId]
            });
        },
    });
}
