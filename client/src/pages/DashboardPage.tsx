import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import EmptyState from "@/components/EmptyState";
import LoadingScreen from "@/pages/partials/LoadingScreen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useLessonsApi } from "@/hooks/use-lessons";
import { useMyCompletionsApi } from "@/hooks/use-completions";
import { BookOpen, CheckCircle2, FileText, Search, Video } from "lucide-react";
import { Link } from "wouter";
import { useMemo, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/use-gsap";
import { gsap } from "gsap";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardInner />
    </ProtectedRoute>
  );
}

function DashboardInner() {
  const { user } = useAuth();
  const lessons = useLessonsApi();
  const completions = useMyCompletionsApi(user?.uid);

  const [q, setQ] = useState("");

  const searchCardRef = useScrollAnimation();
  const lessonsRef = useStaggerAnimation();

  useEffect(() => {
    // Entry animations
    gsap.from(".dashboard-title", {
      y: -20,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      delay: 0.1,
    });
  }, []);

  const completionMap = useMemo(() => {
    const map = new Map<string, boolean>();
    (completions.data ?? []).forEach((c) => {
      map.set(c.lessonId, !!c.completed);
    });
    return map;
  }, [completions.data]);

  const filtered = useMemo(() => {
    const items = lessons.data ?? [];
    const query = q.trim().toLowerCase();
    if (!query) return items;
    return items.filter((l) => l.title.toLowerCase().includes(query));
  }, [lessons.data, q]);

  if (lessons.isLoading) return <LoadingScreen label="Fetching lessons…" />;
  if (lessons.error) {
    return (
      <AppShell title="Dashboard" subtitle="Your lessons">
        <EmptyState
          icon={<BookOpen className="h-6 w-6 text-foreground" />}
          title="Couldn’t load lessons"
          description={String((lessons.error as Error).message ?? lessons.error)}
          action={
            <Button data-testid="retry-lessons" onClick={() => lessons.refetch()} className="rounded-xl">
              Retry
            </Button>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Dashboard"
      subtitle="Pick a lesson. Complete it. Track your progress."
      right={
        <div className="hidden md:flex items-center gap-2">
          <Badge variant="secondary" className="rounded-xl">
            {filtered.length} lesson{filtered.length === 1 ? "" : "s"}
          </Badge>
          <Badge variant="outline" className="rounded-xl">
            {(completions.data ?? []).filter((c) => c.completed).length} completed
          </Badge>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        <Card ref={searchCardRef} className="glass grain border rounded-2xl p-4 sm:p-5 lg:col-span-2 slide-up">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary/16 to-accent/16 border border-border grid place-items-center shadow-sm">
              <Search className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <div className="font-semibold">Search lessons</div>
              <div className="text-xs text-muted-foreground">Filter by title in real time.</div>
            </div>
          </div>
          <div className="mt-4">
            <Input
              data-testid="search-lessons"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title…"
              className="h-11 rounded-xl bg-background/60 border-2 focus-ring"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border bg-card/55 p-3">
              <div className="text-xs text-muted-foreground">Signed in</div>
              <div className="text-sm font-semibold truncate">{user?.email ?? user?.uid}</div>
            </div>
            <div className="rounded-2xl border bg-card/55 p-3">
              <div className="text-xs text-muted-foreground">Progress</div>
              <div className="text-sm font-semibold">
                {(completions.data ?? []).filter((c) => c.completed).length}/{lessons.data?.length ?? 0}
              </div>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-3 space-y-3 sm:space-y-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6 text-foreground" />}
              title="No lessons yet"
              description="Teachers can upload a PDF or video from the Upload page. Once uploaded, lessons appear here."
              action={
                <Link
                  href="/upload"
                  className="inline-flex items-center justify-center rounded-xl px-5 py-3 font-semibold bg-foreground text-background hover:opacity-90 transition"
                  data-testid="go-upload"
                >
                  Go to Upload
                </Link>
              }
            />
          ) : (
            <div ref={lessonsRef} className="space-y-3 sm:space-y-4">
              {filtered.map((l, idx) => {
                const done = completionMap.get(l.id) ?? false;
                const Icon = l.fileType === "pdf" ? FileText : Video;

                return (
                  <Card
                    key={l.id}
                    className={cn(
                      "glass grain border rounded-2xl p-4 sm:p-5 lift slide-up",
                      idx === 0 ? "" : idx === 1 ? "stagger-1" : idx === 2 ? "stagger-2" : "stagger-3",
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-primary/14 to-accent/14 border border-border grid place-items-center shadow-sm flex-none">
                          <Icon className="h-5 w-5 text-foreground" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg sm:text-xl font-[820] leading-snug truncate">
                              {l.title}
                            </h3>
                            <Badge className="rounded-xl" variant={l.fileType === "pdf" ? "secondary" : "default"}>
                              {l.fileType.toUpperCase()}
                            </Badge>
                            {done ? (
                              <Badge className="rounded-xl" variant="outline">
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-primary" />
                                Completed
                              </Badge>
                            ) : (
                              <Badge className="rounded-xl" variant="outline">
                                Not completed
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 truncate">
                            Uploaded by <span className="font-semibold text-foreground/90">{l.uploadedBy}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 flex-none">
                        <Link
                          href={`/lessons/${l.id}`}
                          className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold bg-foreground text-background hover:opacity-90 transition"
                          data-testid={`open-lesson-${l.id}`}
                        >
                          Open
                        </Link>
                        <Button
                          data-testid={`copy-link-${l.id}`}
                          variant="outline"
                          className="rounded-xl"
                          onClick={async () => {
                            const url = `${window.location.origin}/lessons/${l.id}`;
                            await navigator.clipboard.writeText(url);
                          }}
                        >
                          Copy link
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
