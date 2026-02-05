import { ReactNode, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { LogOut, Sparkles, Upload, LayoutDashboard, BookOpen } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function AppShell({
  children,
  title,
  subtitle,
  right,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const [loc] = useLocation();
  const { user, logout } = useAuth();

  const nav = useMemo(
    () => [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/upload", label: "Upload", icon: Upload },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-mesh">
      <header className="container-pad pt-6 sm:pt-10">
        <div className="glass grain rounded-2xl px-4 sm:px-6 py-4 sm:py-5 border lift">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-primary/18 to-accent/18 border border-border grid place-items-center shadow-sm">
                <BookOpen className="h-5 w-5 text-foreground" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-[750] leading-tight truncate">
                    {title}
                  </h1>
                  <Sparkles className="h-4 w-4 text-accent hidden sm:block" />
                </div>
                {subtitle ? (
                  <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {right}
              {user ? (
                <Button
                  data-testid="logout"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => logout.mutate()}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Sign out</span>
                  <span className="sm:hidden">Out</span>
                </Button>
              ) : null}
            </div>
          </div>

          {user ? (
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <nav className="flex flex-wrap items-center gap-2">
                {nav.map((item) => {
                  const active = loc.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold border transition-all duration-200",
                        active
                          ? "bg-foreground text-background border-foreground shadow-sm"
                          : "bg-card/60 hover:bg-card border-border hover:shadow-sm",
                      )}
                      data-testid={`nav-${item.label.toLowerCase()}`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="text-xs text-muted-foreground truncate">
                Signed in as{" "}
                <span className="font-semibold text-foreground">
                  {user.email ?? user.uid}
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <main className="container-pad pb-10 sm:pb-14 pt-6 sm:pt-8">
        <div className="fade-in">{children}</div>
      </main>
    </div>
  );
}
