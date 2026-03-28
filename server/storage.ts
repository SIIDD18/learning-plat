import { getFirestore } from "./firebase-config";
import { MockStorage } from "./mock-storage.js";
import type {
  CreateLessonRequest,
  LessonResponse,
  LessonsListResponse,
  LessonCompletionResponse,
  Lesson,
  LessonCompletion,
} from "@shared/schema";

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

export class FirebaseStorage implements IStorage {
  private db = getFirestore();

  async listLessons(): Promise<LessonsListResponse> {
    const lessonsRef = this.db.collection("lessons");
    const snapshot = await lessonsRef.orderBy("createdAt", "desc").get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        uploadedBy: data.uploadedBy,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Lesson;
    });
  }

  async getLesson(id: string): Promise<LessonResponse | undefined> {
    const docRef = this.db.collection("lessons").doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return undefined;
    }

    const data = doc.data();
    if (!data) {
      return undefined;
    }

    return {
      id: doc.id,
      title: data.title,
      fileUrl: data.fileUrl,
      fileType: data.fileType,
      uploadedBy: data.uploadedBy,
      createdAt: data.createdAt?.toDate() || new Date(),
    } as Lesson;
  }

  async createLesson(input: CreateLessonRequest): Promise<LessonResponse> {
    const lessonsRef = this.db.collection("lessons");
    const docRef = await lessonsRef.add({
      ...input,
      createdAt: new Date(),
    });

    const doc = await docRef.get();
    const data = doc.data();

    return {
      id: doc.id,
      title: data!.title,
      fileUrl: data!.fileUrl,
      fileType: data!.fileType,
      uploadedBy: data!.uploadedBy,
      createdAt: data!.createdAt?.toDate() || new Date(),
    } as Lesson;
  }

  async listCompletionsForUser(
    userId: string,
  ): Promise<LessonCompletionResponse[]> {
    const completionsRef = this.db.collection("lesson_completions");
    const snapshot = await completionsRef.where("userId", "==", userId).get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        lessonId: data.lessonId,
        completed: data.completed,
        completedAt: data.completedAt?.toDate() || null,
      } as LessonCompletion;
    });
  }

  async setCompletion(params: {
    userId: string;
    lessonId: string;
    completed: boolean;
  }): Promise<LessonCompletionResponse> {
    const { userId, lessonId, completed } = params;

    const completionsRef = this.db.collection("lesson_completions");
    const snapshot = await completionsRef
      .where("userId", "==", userId)
      .where("lessonId", "==", lessonId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      // Create new completion
      const docRef = await completionsRef.add({
        userId,
        lessonId,
        completed,
        completedAt: completed ? new Date() : null,
      });

      const doc = await docRef.get();
      const data = doc.data();

      return {
        id: doc.id,
        userId: data!.userId,
        lessonId: data!.lessonId,
        completed: data!.completed,
        completedAt: data!.completedAt?.toDate() || null,
      } as LessonCompletion;
    }

    // Update existing completion
    const existingDoc = snapshot.docs[0];
    await existingDoc.ref.update({
      completed,
      completedAt: completed ? new Date() : null,
    });

    const updatedDoc = await existingDoc.ref.get();
    const data = updatedDoc.data();

    return {
      id: updatedDoc.id,
      userId: data!.userId,
      lessonId: data!.lessonId,
      completed: data!.completed,
      completedAt: data!.completedAt?.toDate() || null,
    } as LessonCompletion;
  }
}

console.log("🔧 Initializing storage...");

// For now, use mock storage until Firebase credentials are configured
const storageInstance: IStorage = new MockStorage();

console.log("✅ MockStorage ready with sample lessons");

export const storage = storageInstance;
