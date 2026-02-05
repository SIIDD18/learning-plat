import { ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import LoadingScreen from "@/pages/partials/LoadingScreen";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth();

  if (initializing) return <LoadingScreen label="Warming up your workspace…" />;
  if (!user) return <Redirect to="/login" />;

  return <>{children}</>;
}
