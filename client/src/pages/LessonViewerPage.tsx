import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoadingScreen from "@/pages/partials/LoadingScreen";
import EmptyState from "@/components/EmptyState";
import GradientButton from "@/components/GradientButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useLessonsApi } from "@/hooks/use-lessons";
import { useMyCompletionsApi, useMarkCompletedApi } from "@/hooks/use-completions";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Download, FileText, PlayCircle, XCircle } from "lucide-react";
import { useMemo, useEffect } from "react";
import { useRoute } from "wouter";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/use-gsap";
import { gsap } from "gsap";

export default function LessonViewerPage() {
  return (
    <ProtectedRoute>
      <LessonViewerInner />
    </ProtectedRoute>
  );
}

function LessonViewerInner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, params] = useRoute("/lessons/:id");

  const lessonId = params?.id;
  const lessons = useLessonsApi();
  const completions = useMyCompletionsApi(user?.uid);
  const upsert = useMarkCompletedApi();

  const contentRef = useScrollAnimation();
  const actionsRef = useStaggerAnimation();

  useEffect(() => {
    gsap.from(".lesson-header", {
      y: -20,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      delay: 0.1,
    });
  }, []);

  const lesson = useMemo(() => {
    if (!lessonId) return null;
    return (lessons.data ?? []).find((l) => l.id === lessonId) ?? null;
  }, [lessons.data, lessonId]);

  const completed = useMemo(() => {
    if (!lessonId) return false;
    const list = completions.data ?? [];
    return list.some((c) => c.lessonId === lessonId && c.completed);
  }, [completions.data, lessonId]);

  useEffect(() => {
    if (upsert.error) {
      toast({
        title: "Couldn’t update completion",
        description: String((upsert.error as Error).message ?? upsert.error),
        variant: "destructive",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upsert.error]);

  if (lessons.isLoading) return <LoadingScreen label="Opening lesson…" />;

  if (!lessonId) {
    return (
      <AppShell title="Lesson" subtitle="Viewer">
        <EmptyState
          icon={<XCircle className="h-6 w-6 text-foreground" />}
          title="Invalid lesson link"
          description="This lesson URL is missing an id."
        />
      </AppShell>
    );
  }

  if (!lesson) {
    return (
      <AppShell title="Lesson not found" subtitle="The lesson may have been removed.">
        <EmptyState
          icon={<XCircle className="h-6 w-6 text-foreground" />}
          title="Lesson not found"
          description="We couldn’t find that lesson in Firestore."
          action={
            <Button
              data-testid="back-to-dashboard"
              className="rounded-xl"
              onClick={() => (window.location.href = "/dashboard")}
            >
              Back to dashboard
            </Button>
          }
        />
      </AppShell>
    );
  }

  const isPdf = lesson.fileType === "pdf";

  return (
    <AppShell title={lesson.title} subtitle={isPdf ? "PDF handout" : "Video lesson"}>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        <Card ref={contentRef} className="glass grain border rounded-2xl overflow-hidden lg:col-span-3 slide-up lesson-header">
          <div className="p-4 sm:p-5 border-b bg-card/40">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {isPdf ? (
                    <FileText className="h-5 w-5 text-accent" />
                  ) : (
                    <PlayCircle className="h-5 w-5 text-primary" />
                  )}
                  <h2 className="text-xl sm:text-2xl font-[820] truncate">{lesson.title}</h2>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Uploaded by <span className="font-semibold text-foreground/90">{lesson.uploadedBy}</span>
                </p>
              </div>
              {completed ? (
                <div className="inline-flex items-center gap-2 rounded-xl border bg-primary/8 px-3 py-2 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Completed
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-xl border bg-card/60 px-3 py-2 text-sm font-semibold">
                  Not completed
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {isPdf ? (
              <div className="rounded-2xl border bg-card/55 p-5">
                <p className="text-sm text-muted-foreground">
                  This lesson is a PDF. Open it in a new tab or download it.
                </p>
                <div className="mt-4 flex flex-col sm:flex-row gap-3">
                  <a
                    data-testid="open-pdf"
                    href={lesson.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-xl px-5 py-3 font-semibold bg-foreground text-background hover:opacity-90 transition"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Open PDF
                  </a>

                  <Button
                    data-testid="copy-file-url"
                    variant="outline"
                    className="rounded-xl"
                    onClick={async () => {
                      await navigator.clipboard.writeText(lesson.fileUrl);
                      toast({ title: "Copied", description: "File URL copied to clipboard." });
                    }}
                  >
                    Copy URL
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border overflow-hidden bg-black">
                <video
                  data-testid="video-player"
                  src={lesson.fileUrl}
                  controls
                  className="w-full h-auto max-h-[65vh]"
                />
              </div>
            )}
          </div>
        </Card>

        <div ref={actionsRef} className="lg:col-span-2 space-y-4 sm:space-y-6">
          <Card className="glass grain border rounded-2xl p-5 sm:p-6 lift slide-up stagger-1">
            <div className="text-sm">
              <div className="font-semibold">Progress</div>
              <p className="text-muted-foreground mt-1">
                Mark lessons complete to track what you’ve finished.
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <GradientButton
                  data-testid="mark-completed"
                  loading={upsert.isPending}
                  onClick={() => {
                    if (!user) return;
                    upsert.mutate({ userId: user.uid, lessonId: lesson.id, completed: true });
                  }}
                >
                  Mark as completed
                </GradientButton>

                <Button
                  data-testid="mark-incomplete"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => {
                    if (!user) return;
                    upsert.mutate({ userId: user.uid, lessonId: lesson.id, completed: false });
                  }}
                >
                  Mark as incomplete
                </Button>
              </div>
            </div>
          </Card>

          <Card className="glass grain border rounded-2xl p-5 sm:p-6 lift slide-up stagger-2">
            <div className="text-sm">
              <div className="font-semibold">Quick actions</div>
              <div className="mt-3 flex flex-col gap-2">
                <Button
                  data-testid="back-dashboard"
                  className="rounded-xl"
                  onClick={() => (window.location.href = "/dashboard")}
                >
                  Back to dashboard
                </Button>
                <Button
                  data-testid="share-lesson"
                  variant="outline"
                  className="rounded-xl"
                  onClick={async () => {
                    const url = window.location.href;
                    await navigator.clipboard.writeText(url);
                    toast({ title: "Link copied", description: "Share it with your students." });
                  }}
                >
                  Copy lesson link
                </Button>
              </div>
            </div>
          </Card>

          <Card className="glass grain border rounded-2xl p-5 sm:p-6 slide-up stagger-3">
            <div className="text-xs text-muted-foreground">
              Completion status is stored per user in Firestore collection{" "}
              <span className="font-mono text-foreground/90">lesson_completions</span>.
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
