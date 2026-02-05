import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GradientButton from "@/components/GradientButton";
import { useAuth } from "@/hooks/use-auth";
import { useCreateLessonFirebase } from "@/hooks/use-lessons-firebase";
import { useToast } from "@/hooks/use-toast";
import { FileUp, FileText, Video, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export default function UploadPage() {
  return (
    <ProtectedRoute>
      <UploadInner />
    </ProtectedRoute>
  );
}

function UploadInner() {
  const { user } = useAuth();
  const createLesson = useCreateLessonFirebase();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const type = useMemo(() => {
    if (!file) return null;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const isPdf = file.type.includes("pdf") || ext === "pdf";
    return isPdf ? ("pdf" as const) : ("video" as const);
  }, [file]);

  useEffect(() => {
    if (createLesson.error) {
      toast({
        title: "Upload failed",
        description: String(createLesson.error.message ?? createLesson.error),
        variant: "destructive",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createLesson.error]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    if (!title.trim()) {
      toast({ title: "Title required", description: "Give this lesson a clear title.", variant: "destructive" });
      return;
    }
    if (!file) {
      toast({ title: "File required", description: "Upload a PDF or a video file.", variant: "destructive" });
      return;
    }

    createLesson.mutate({
      title: title.trim(),
      file,
      uploadedBy: user.email ?? user.uid,
    });

    toast({
      title: "Uploading…",
      description: "Keep this tab open until the upload completes.",
    });
  }

  return (
    <AppShell
      title="Upload lesson"
      subtitle="Teacher view — add one PDF or video, instantly available on the dashboard."
      right={
        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="h-4 w-4 text-accent" />
          Minimal MVP
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        <Card className="glass grain border rounded-2xl overflow-hidden lg:col-span-3 slide-up">
          <CardHeader>
            <CardTitle className="text-2xl font-[820] flex items-center gap-2">
              <FileUp className="h-5 w-5 text-primary" />
              New lesson
            </CardTitle>
            <CardDescription>Upload once. Students can stream video or download PDFs.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="title">Lesson title</Label>
                <Input
                  data-testid="lesson-title"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Intro to Photosynthesis"
                  className="h-11 rounded-xl bg-background/60 border-2 focus-ring"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Lesson file</Label>
                <Input
                  data-testid="lesson-file"
                  id="file"
                  type="file"
                  accept="video/*,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="h-11 rounded-xl bg-background/60 border-2 focus-ring file:mr-3 file:rounded-lg file:border-0 file:bg-foreground file:text-background file:px-3 file:py-2 file:font-semibold hover:file:opacity-90"
                />
                <p className="text-xs text-muted-foreground">
                  Allowed: any video format (<span className="font-mono">video/*</span>) or PDF.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="text-sm">
                  <div className="font-semibold">Detected type</div>
                  <div className="text-muted-foreground">
                    {type ? (
                      <span className="inline-flex items-center gap-2">
                        {type === "pdf" ? (
                          <FileText className="h-4 w-4 text-accent" />
                        ) : (
                          <Video className="h-4 w-4 text-primary" />
                        )}
                        {type.toUpperCase()}
                      </span>
                    ) : (
                      "—"
                    )}
                  </div>
                </div>

                <GradientButton
                  data-testid="upload-submit"
                  type="submit"
                  loading={createLesson.isPending}
                  className="sm:min-w-[200px]"
                >
                  {createLesson.isPending ? "Uploading…" : "Publish lesson"}
                </GradientButton>
              </div>

              {createLesson.isSuccess ? (
                <div className="rounded-2xl border bg-primary/8 p-4 text-sm">
                  <div className="font-semibold">Lesson published</div>
                  <div className="text-muted-foreground mt-1">
                    It should appear on the dashboard immediately.
                  </div>
                </div>
              ) : null}
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <Card className="glass grain border rounded-2xl p-6 lift slide-up stagger-1">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary/16 to-accent/16 border border-border grid place-items-center shadow-sm">
                <Video className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <div className="font-semibold">Video lessons</div>
                <p className="text-sm text-muted-foreground mt-1">
                  Students can play videos directly in the lesson viewer.
                </p>
              </div>
            </div>
          </Card>

          <Card className="glass grain border rounded-2xl p-6 lift slide-up stagger-2">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-accent/16 to-primary/16 border border-border grid place-items-center shadow-sm">
                <FileText className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <div className="font-semibold">PDF handouts</div>
                <p className="text-sm text-muted-foreground mt-1">
                  PDFs open in a new tab (or download) from the viewer page.
                </p>
              </div>
            </div>
          </Card>

          <Card className="glass grain border rounded-2xl p-6 lift slide-up stagger-3">
            <div className="text-sm">
              <div className="font-semibold">Behind the scenes</div>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>• Uploads stored in Firebase Storage</li>
                <li>• Lessons stored in Firestore collection: <span className="font-mono">lessons</span></li>
                <li>• Completions stored in <span className="font-mono">lesson_completions</span></li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
