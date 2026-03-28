import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLessonsFirebase } from "@/hooks/use-lessons-firebase";
import { useIsEnrolled, useEnrollInCourse, useUnenrollFromCourse } from "@/hooks/use-student-enrollments";
import { useCompletionsFirebase } from "@/hooks/use-completions-firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import GradientButton from "@/components/GradientButton";
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Clock,
    PlayCircle,
    UserCheck,
    Award,
    FileText,
    Video,
} from "lucide-react";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/use-gsap";
import { useToast } from "@/hooks/use-toast";

export default function StudentCoursePage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [, setLoc] = useLocation();
    const { toast } = useToast();

    const { data: lessons, isLoading: lessonsLoading } = useLessonsFirebase();
    const { data: enrollment, isLoading: enrollmentLoading } = useIsEnrolled(user?.uid, id);
    const { data: completions } = useCompletionsFirebase();

    const enrollMutation = useEnrollInCourse();
    const unenrollMutation = useUnenrollFromCourse();

    const headerRef = useScrollAnimation();
    const contentRef = useStaggerAnimation();

    useEffect(() => {
        if (!user) setLoc("/student/login");
    }, [user, setLoc]);

    if (!user) return null;

    const lesson = lessons?.find((l) => l.id === id);

    if (lessonsLoading || enrollmentLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 grid place-items-center">
                <div className="text-center space-y-4">
                    <div className="h-12 w-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin mx-auto"></div>
                    <p className="text-muted-foreground">Loading course...</p>
                </div>
            </div>
        );
    }

    if (!lesson) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 grid place-items-center p-4">
                <Card className="glass grain border rounded-2xl max-w-md">
                    <CardContent className="p-8 text-center space-y-4">
                        <div className="h-16 w-16 rounded-2xl bg-destructive/10 border border-destructive/20 grid place-items-center mx-auto">
                            <BookOpen className="h-8 w-8 text-destructive" />
                        </div>
                        <h2 className="text-2xl font-[820]">Course Not Found</h2>
                        <p className="text-muted-foreground">
                            The course you're looking for doesn't exist or has been removed.
                        </p>
                        <Button onClick={() => setLoc("/student/dashboard")} className="rounded-xl">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const isEnrolled = !!enrollment;
    const lessonCompletion = completions?.find(
        (c) => c.lessonId === id && c.userId === user.uid
    );
    const isCompleted = lessonCompletion?.completed || false;
    const progress = isCompleted ? 100 : isEnrolled ? 45 : 0; // Mock progress, can be enhanced

    const handleEnroll = async () => {
        if (!user.uid) return;

        try {
            await enrollMutation.mutateAsync({ userId: user.uid, lessonId: id! });
            toast({
                title: "Enrolled successfully! 🎉",
                description: "You can now start learning this course.",
            });
        } catch (error) {
            toast({
                title: "Enrollment failed",
                description: "Please try again later.",
                variant: "destructive",
            });
        }
    };

    const handleUnenroll = async () => {
        if (!enrollment) return;

        try {
            await unenrollMutation.mutateAsync({
                enrollmentId: enrollment.id,
                userId: user.uid!,
                lessonId: id!,
            });
            toast({
                title: "Unenrolled",
                description: "You've been removed from this course.",
            });
        } catch (error) {
            toast({
                title: "Unenrollment failed",
                description: "Please try again later.",
                variant: "destructive",
            });
        }
    };

    const fileIcon = lesson.fileType === "pdf" ? FileText : Video;
    const FileIcon = fileIcon;

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            {/* Header */}
            <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
                <div className="container mx-auto px-4 py-4">
                    <Button
                        variant="ghost"
                        onClick={() => setLoc("/student/dashboard")}
                        className="rounded-xl"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Button>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
                {/* Course Header */}
                <div ref={headerRef}>
                    <Card className="glass grain border rounded-2xl overflow-hidden">
                        <CardHeader className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                                <div className="space-y-3 flex-1">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-border grid place-items-center">
                                            <FileIcon className="h-7 w-7 text-primary" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-3xl font-[820]">{lesson.title}</CardTitle>
                                            <CardDescription className="text-base mt-1">
                                                Uploaded by {lesson.uploadedBy}
                                            </CardDescription>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-wrap">
                                        <Badge variant="outline" className="rounded-full">
                                            <FileIcon className="h-3 w-3 mr-1" />
                                            {lesson.fileType.toUpperCase()}
                                        </Badge>
                                        {isEnrolled && (
                                            <Badge variant="default" className="rounded-full bg-green-500/10 text-green-500 border-green-500/20">
                                                <UserCheck className="h-3 w-3 mr-1" />
                                                Enrolled
                                            </Badge>
                                        )}
                                        {isCompleted && (
                                            <Badge variant="default" className="rounded-full bg-blue-500/10 text-blue-500 border-blue-500/20">
                                                <Award className="h-3 w-3 mr-1" />
                                                Completed
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    {!isEnrolled ? (
                                        <GradientButton
                                            onClick={handleEnroll}
                                            loading={enrollMutation.isPending}
                                            className="whitespace-nowrap"
                                        >
                                            Enroll Now
                                        </GradientButton>
                                    ) : (
                                        <>
                                            <GradientButton
                                                onClick={() => setLoc(`/lessons/${id}`)}
                                                className="whitespace-nowrap"
                                            >
                                                <PlayCircle className="h-4 w-4 mr-2" />
                                                {isCompleted ? "Review Course" : "Continue Learning"}
                                            </GradientButton>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleUnenroll}
                                                disabled={unenrollMutation.isPending}
                                                className="rounded-xl"
                                            >
                                                Unenroll
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>

                            {isEnrolled && (
                                <>
                                    <Separator />
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Course Progress</span>
                                            <span className="font-semibold">{progress}%</span>
                                        </div>
                                        <Progress value={progress} className="h-2" />
                                    </div>
                                </>
                            )}
                        </CardHeader>
                    </Card>
                </div>

                {/* Course Content */}
                <div ref={contentRef} className="grid md:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        <Card className="glass grain border rounded-2xl overflow-hidden">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BookOpen className="h-5 w-5 text-primary" />
                                    About This Course
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">
                                    This course provides comprehensive learning materials to help you master the subject.
                                    Access engaging {lesson.fileType === "pdf" ? "PDF documents" : "video lectures"} and
                                    track your progress as you learn.
                                </p>
                                <Separator />
                                <div className="space-y-3">
                                    <h4 className="font-semibold">What You'll Learn</h4>
                                    <ul className="space-y-2 text-sm text-muted-foreground">
                                        <li className="flex items-start gap-2">
                                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span>Comprehensive understanding of core concepts</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span>Practical applications and real-world examples</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span>Skills to apply knowledge in your projects</span>
                                        </li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="glass grain border rounded-2xl overflow-hidden">
                            <CardHeader>
                                <CardTitle className="text-lg">Course Info</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center">
                                            <Clock className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Duration</p>
                                            <p className="font-semibold">Self-paced</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-lg bg-accent/10 border border-accent/20 grid place-items-center">
                                            <FileIcon className="h-5 w-5 text-accent" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Format</p>
                                            <p className="font-semibold capitalize">{lesson.fileType}</p>
                                        </div>
                                    </div>

                                    {isCompleted && (
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-green-500/10 border border-green-500/20 grid place-items-center">
                                                <Award className="h-5 w-5 text-green-500" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Status</p>
                                                <p className="font-semibold text-green-500">Completed</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
