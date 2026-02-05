import { ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import LoadingScreen from "@/pages/partials/LoadingScreen";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, initializing, isConfigured } = useAuth();

  if (initializing) return <LoadingScreen label="Warming up your workspace…" />;
  if (!isConfigured) return <Redirect to="/login" />;
  if (!user) return <Redirect to="/login" />;

  return <>{children}</>;
}
