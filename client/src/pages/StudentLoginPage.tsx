import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GradientButton from "@/components/GradientButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, GraduationCap, Sparkles, ArrowRight } from "lucide-react";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/use-gsap";
import { gsap } from "gsap";

export default function StudentLoginPage() {
    const { user, login } = useAuth();
    const [, setLoc] = useLocation();
    const { toast } = useToast();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const headerRef = useScrollAnimation();
    const formRef = useScrollAnimation();
    const featuresRef = useStaggerAnimation();

    useEffect(() => {
        // Entry animation for the page
        gsap.from(".hero-title", {
            y: -30,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            delay: 0.2,
        });

        gsap.from(".hero-subtitle", {
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            delay: 0.4,
        });

        gsap.from(".login-card", {
            scale: 0.95,
            opacity: 0,
            duration: 0.8,
            ease: "back.out(1.7)",
            delay: 0.6,
        });
    }, []);

    useEffect(() => {
        if (user) setLoc("/student/dashboard");
    }, [user, setLoc]);

    useEffect(() => {
        if (login.error) {
            toast({
                title: "Login failed",
                description: String(login.error.message ?? login.error),
                variant: "destructive",
            });
        }
    }, [login.error, toast]);

    const busy = login.isPending;

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail || password.length < 6) {
            toast({
                title: "Check your details",
                description: "Enter a valid email and password (6+ characters).",
                variant: "destructive",
            });
            return;
        }

        login.mutate({ email: trimmedEmail, password });
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
            </div>

            <div className="relative z-10 container mx-auto px-4 py-12 min-h-screen flex items-center justify-center">
                <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left side - Hero content */}
                    <div ref={headerRef} className="space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Welcome Students</span>
                        </div>

                        <div className="space-y-4">
                            <h1 className="hero-title text-5xl md:text-6xl font-[820] leading-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                                Your Learning
                                <br />
                                Journey Starts Here
                            </h1>
                            <p className="hero-subtitle text-lg text-muted-foreground max-w-md">
                                Access your courses, track your progress, and achieve your educational goals with our modern learning platform.
                            </p>
                        </div>

                        {/* Feature highlights */}
                        <div ref={featuresRef} className="space-y-4">
                            {[
                                { icon: BookOpen, title: "Interactive Lessons", desc: "Engage with rich multimedia content" },
                                { icon: GraduationCap, title: "Track Progress", desc: "Monitor your learning achievements" },
                                { icon: Sparkles, title: "Personalized Experience", desc: "Tailored content just for you" },
                            ].map((feature, idx) => (
                                <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-background/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-colors">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-border flex items-center justify-center flex-shrink-0">
                                        <feature.icon className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-sm">{feature.title}</h3>
                                        <p className="text-sm text-muted-foreground">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right side - Login form */}
                    <div ref={formRef}>
                        <Card className="login-card glass grain border rounded-2xl overflow-hidden shadow-2xl">
                            <CardHeader className="space-y-1 pb-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-border grid place-items-center">
                                        <GraduationCap className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-2xl font-[820]">Student Login</CardTitle>
                                        <CardDescription>Sign in to access your courses</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <form onSubmit={onSubmit} className="space-y-5">
                                    <div className="space-y-2">
                                        <Label htmlFor="student-email">Email Address</Label>
                                        <Input
                                            id="student-email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="student@university.edu"
                                            className="h-12 rounded-xl bg-background/60 border-2 focus-ring"
                                            autoComplete="email"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-password">Password</Label>
                                        <Input
                                            id="student-password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="h-12 rounded-xl bg-background/60 border-2 focus-ring"
                                            autoComplete="current-password"
                                        />
                                    </div>

                                    <GradientButton
                                        type="submit"
                                        loading={busy}
                                        className="w-full h-12 text-base group"
                                    >
                                        <span>Sign In</span>
                                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </GradientButton>

                                    <div className="space-y-3 pt-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="w-full rounded-xl"
                                            onClick={() => {
                                                setEmail("student@example.com");
                                                setPassword("password");
                                            }}
                                        >
                                            Fill Demo Credentials
                                        </Button>

                                        <div className="text-center text-sm text-muted-foreground">
                                            Need help? <a href="#" className="text-primary hover:underline">Contact Support</a>
                                        </div>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <p className="text-xs text-muted-foreground text-center mt-6">
                            <BookOpen className="inline h-3 w-3 mr-1" />
                            Access your personalized learning dashboard after signing in
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
