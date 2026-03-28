import type {
    CreateLessonRequest,
    LessonResponse,
    LessonsListResponse,
    LessonCompletionResponse,
    Lesson,
    LessonCompletion,
} from "@shared/schema";
import type { IStorage } from "./storage";

// In-memory mock storage for development/testing
export class MockStorage implements IStorage {
    private lessons: Map<string, Lesson> = new Map();
    private completions: Map<string, LessonCompletion> = new Map();
    private lessonIdCounter = 1;
    private completionIdCounter = 1;

    constructor() {
        // Add some sample data
        this.seedData();
    }

    private seedData() {
        const sampleLessons = [
            {
                id: "lesson-1",
                title: "Introduction to JavaScript",
                fileUrl: "https://example.com/js-intro.pdf",
                fileType: "pdf",
                uploadedBy: "admin",
                createdAt: new Date("2024-01-15"),
            },
            {
                id: "lesson-2",
                title: "React Fundamentals",
                fileUrl: "https://example.com/react-basics.pdf",
                fileType: "pdf",
                uploadedBy: "admin",
                createdAt: new Date("2024-01-20"),
            },
            {
                id: "lesson-3",
                title: "Firebase Deep Dive",
                fileUrl: "https://example.com/firebase.pdf",
                fileType: "pdf",
                uploadedBy: "admin",
                createdAt: new Date("2024-02-01"),
            },
        ];

        sampleLessons.forEach((lesson) => this.lessons.set(lesson.id, lesson));
    }

    async listLessons(): Promise<LessonsListResponse> {
        return Array.from(this.lessons.values()).sort(
            (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        );
    }

    async getLesson(id: string): Promise<LessonResponse | undefined> {
        return this.lessons.get(id);
    }

    async createLesson(input: CreateLessonRequest): Promise<LessonResponse> {
        const id = `lesson-${this.lessonIdCounter++}`;
        const lesson: Lesson = {
            id,
            ...input,
            createdAt: new Date(),
        };
        this.lessons.set(id, lesson);
        return lesson;
    }

    async listCompletionsForUser(
        userId: string
    ): Promise<LessonCompletionResponse[]> {
        return Array.from(this.completions.values()).filter(
            (c) => c.userId === userId
        );
    }

    async setCompletion(params: {
        userId: string;
        lessonId: string;
        completed: boolean;
    }): Promise<LessonCompletionResponse> {
        const { userId, lessonId, completed } = params;

        // Find existing completion
        const existing = Array.from(this.completions.values()).find(
            (c) => c.userId === userId && c.lessonId === lessonId
        );

        if (existing) {
            // Update existing
            existing.completed = completed;
            existing.completedAt = completed ? new Date() : null;
            this.completions.set(existing.id, existing);
            return existing;
        }

        // Create new completion
        const id = `completion-${this.completionIdCounter++}`;
        const completion: LessonCompletion = {
            id,
            userId,
            lessonId,
            completed,
            completedAt: completed ? new Date() : null,
        };
        this.completions.set(id, completion);
        return completion;
    }
}
