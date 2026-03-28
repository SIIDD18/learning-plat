import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GradientButton from "@/components/GradientButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { user, login, signup } = useAuth();
  const [, setLoc] = useLocation();
  const { toast } = useToast();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const configMissing = useMemo(() => {
    const ok =
      !!import.meta.env.VITE_FIREBASE_API_KEY &&
      !!import.meta.env.VITE_FIREBASE_PROJECT_ID &&
      !!import.meta.env.VITE_FIREBASE_APP_ID;
    return !ok;
  }, []);

  useEffect(() => {
    if (user) setLoc("/dashboard");
  }, [user, setLoc]);

  useEffect(() => {
    const err = login.error || signup.error;
    if (err) toast({ title: "Authentication failed", description: String(err.message ?? err), variant: "destructive" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [login.error, signup.error]);

  useEffect(() => {
    if (signup.isSuccess) {
      toast({
        title: "Account created!",
        description: "Please sign in with your new credentials.",
      });
      setMode("login");
      setPassword("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signup.isSuccess]);

  const busy = login.isPending || signup.isPending;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 6) {
      toast({
        title: "Check your details",
        description: "Enter a valid email and a password (6+ characters).",
        variant: "destructive",
      });
      return;
    }

    if (mode === "login") {
      login.mutate({ email: trimmedEmail, password });
    } else {
      signup.mutate({ email: trimmedEmail, password });
    }
  }

  return (
    <div className="min-h-screen bg-mesh grid place-items-center px-4 py-10">
      <div className="w-full max-w-md slide-up">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/18 to-accent/18 border border-border grid place-items-center shadow-sm">
            <BookOpen className="h-5 w-5 text-foreground" />
          </div>
          <h1 className="mt-4 text-3xl font-[820] leading-tight">Cloud Classroom</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A clean, minimal e‑learning MVP: upload → learn → complete.
          </p>
        </div>

        {configMissing ? (
          <div className="glass grain rounded-2xl border p-5 mb-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-2xl bg-destructive/10 border border-destructive/20 grid place-items-center">
                <ShieldCheck className="h-5 w-5 text-destructive" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold">Firebase config missing</div>
                <p className="text-sm text-muted-foreground mt-1">
                  Set <span className="font-mono">VITE_FIREBASE_API_KEY</span>,{" "}
                  <span className="font-mono">VITE_FIREBASE_PROJECT_ID</span>,{" "}
                  <span className="font-mono">VITE_FIREBASE_APP_ID</span>.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <Card className="glass grain border rounded-2xl overflow-hidden">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-[820]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Sign in with email + password."
                : "Sign up to start tracking lesson progress."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  data-testid="email"
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.edu"
                  className="h-11 rounded-xl bg-background/60 border-2 focus-ring"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  data-testid="password"
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 rounded-xl bg-background/60 border-2 focus-ring"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum 6 characters (Firebase requirement).
                </p>
              </div>

              <GradientButton
                data-testid="submit-auth"
                type="submit"
                loading={busy}
                className="w-full"
              >
                {mode === "login" ? "Sign in" : "Create account"}
              </GradientButton>

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                  data-testid="toggle-mode"
                  type="button"
                  variant="ghost"
                  className="rounded-xl"
                  onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}
                >
                  {mode === "login" ? "Need an account?" : "Have an account?"}
                </Button>

                <Button
                  data-testid="demo-fill"
                  type="button"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => {
                    setEmail("teacher@example.com");
                    setPassword("password");
                  }}
                >
                  Fill demo
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Tip: Teachers can upload lessons from the Upload tab after signing in.
        </p>
      </div>
    </div>
  );
}
