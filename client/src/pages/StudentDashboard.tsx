import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    BookOpen,
    GraduationCap,
    LogOut,
    PlayCircle,
    CheckCircle2,
    Clock,
    TrendingUp,
    Award,
    Calendar,
    Search,
} from "lucide-react";
import { useScrollAnimation, useStaggerAnimation, useFadeIn } from "@/hooks/use-gsap";
import { gsap } from "gsap";
import { Input } from "@/components/ui/input";

// Mock data for lessons (in real app, this would come from API)
const mockLessons = [
    {
        id: "1",
        title: "Introduction to React",
        description: "Learn the basics of React including components, props, and state",
        progress: 75,
        duration: "2h 30m",
        completed: false,
        enrolled: true,
    },
    {
        id: "2",
        title: "Advanced TypeScript",
        description: "Deep dive into TypeScript generics, utility types, and advanced patterns",
        progress: 100,
        duration: "3h 15m",
        completed: true,
        enrolled: true,
    },
    {
        id: "3",
        title: "CSS Grid & Flexbox",
        description: "Master modern CSS layout techniques for responsive designs",
        progress: 45,
        duration: "1h 45m",
        completed: false,
        enrolled: true,
    },
    {
        id: "4",
        title: "Node.js Fundamentals",
        description: "Build backend applications with Node.js and Express",
        progress: 0,
        duration: "4h 20m",
        completed: false,
        enrolled: false,
    },
];

export default function StudentDashboard() {
    const { user, logout } = useAuth();
    const [, setLoc] = useLocation();
    const [searchQuery, setSearchQuery] = useState("");

    const headerRef = useFadeIn();
    const statsRef = useStaggerAnimation();
    const lessonsRef = useStaggerAnimation();

    useEffect(() => {
        if (!user) setLoc("/student/login");
    }, [user, setLoc]);

    useEffect(() => {
        // Entry animations
        gsap.from(".dashboard-header", {
            y: -20,
            opacity: 0,
            duration: 0.6,
            ease: "power2.out",
        });

        gsap.from(".welcome-section", {
            x: -30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            delay: 0.2,
        });
    }, []);

    const handleLogout = async () => {
        await logout.mutateAsync();
        setLoc("/student/login");
    };

    const filteredLessons = mockLessons.filter(
        (lesson) =>
            lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            lesson.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const enrolledLessons = mockLessons.filter((l) => l.enrolled);
    const completedLessons = enrolledLessons.filter((l) => l.completed);
    const avgProgress =
        enrolledLessons.reduce((acc, l) => acc + l.progress, 0) / enrolledLessons.length;

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            {/* Header */}
            <header className="dashboard-header sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-border grid place-items-center">
                                <GraduationCap className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-xl font-[820]">Cloud Classroom</h1>
                                <p className="text-xs text-muted-foreground">Student Portal</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border-2 border-primary/20">
                                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-semibold">
                                    {user.email?.[0]?.toUpperCase() || "S"}
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleLogout}
                                className="rounded-xl"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8 space-y-8">
                {/* Welcome Section */}
                <div ref={headerRef} className="welcome-section space-y-2">
                    <h2 className="text-4xl font-[820] bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Welcome back! 👋
                    </h2>
                    <p className="text-muted-foreground">
                        Continue your learning journey where you left off
                    </p>
                </div>

                {/* Stats Cards */}
                <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="glass grain border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Enrolled Courses</p>
                                    <p className="text-3xl font-[820] mt-1">{enrolledLessons.length}</p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 grid place-items-center">
                                    <BookOpen className="h-6 w-6 text-blue-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass grain border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Completed</p>
                                    <p className="text-3xl font-[820] mt-1">{completedLessons.length}</p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/30 grid place-items-center">
                                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass grain border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Avg Progress</p>
                                    <p className="text-3xl font-[820] mt-1">{Math.round(avgProgress)}%</p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 grid place-items-center">
                                    <TrendingUp className="h-6 w-6 text-purple-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass grain border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Achievements</p>
                                    <p className="text-3xl font-[820] mt-1">{completedLessons.length * 2}</p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 border border-amber-500/30 grid place-items-center">
                                    <Award className="h-6 w-6 text-amber-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search Bar */}
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search courses..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-background/60 border-2"
                    />
                </div>

                {/* Lessons Grid */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-[820]">My Courses</h3>
                        <div className="flex gap-2">
                            <Badge variant="outline" className="rounded-full">All</Badge>
                            <Badge variant="outline" className="rounded-full">In Progress</Badge>
                            <Badge variant="outline" className="rounded-full">Completed</Badge>
                        </div>
                    </div>

                    <div ref={lessonsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredLessons.map((lesson) => (
                            <Card
                                key={lesson.id}
                                className="glass grain border rounded-2xl overflow-hidden hover:border-primary/30 transition-all hover:shadow-xl group cursor-pointer"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <CardTitle className="text-lg font-[820] group-hover:text-primary transition-colors">
                                            {lesson.title}
                                        </CardTitle>
                                        {lesson.completed && (
                                            <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                                        )}
                                    </div>
                                    <CardDescription className="text-sm line-clamp-2">
                                        {lesson.description}
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    {lesson.enrolled && (
                                        <>
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-muted-foreground">Progress</span>
                                                    <span className="font-semibold">{lesson.progress}%</span>
                                                </div>
                                                <Progress value={lesson.progress} className="h-2" />
                                            </div>
                                            <Separator />
                                        </>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="h-4 w-4" />
                                            <span>{lesson.duration}</span>
                                        </div>

                                        {lesson.enrolled ? (
                                            <Button
                                                size="sm"
                                                variant="default"
                                                className="rounded-xl group/btn"
                                                onClick={() => setLoc(`/lessons/${lesson.id}`)}
                                            >
                                                <PlayCircle className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
                                                Continue
                                            </Button>
                                        ) : (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="rounded-xl"
                                            >
                                                Enroll Now
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Learning Schedule */}
                <Card className="glass grain border rounded-2xl overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl font-[820]">This Week's Schedule</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {["Monday", "Wednesday", "Friday"].map((day, idx) => (
                                <div
                                    key={day}
                                    className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/50"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center">
                                            <span className="text-sm font-semibold">{day.slice(0, 3)}</span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm">Study Session</p>
                                            <p className="text-xs text-muted-foreground">2:00 PM - 4:00 PM</p>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="rounded-full">
                                        {idx === 0 ? "Today" : "Upcoming"}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
