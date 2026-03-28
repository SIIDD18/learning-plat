import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import UploadPage from "@/pages/UploadPage";
import LessonViewerPage from "@/pages/LessonViewerPage";
import HomeRedirect from "@/pages/HomeRedirect";
import StudentLoginPage from "@/pages/StudentLoginPage";
import StudentDashboard from "@/pages/StudentDashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/login" component={LoginPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/upload" component={UploadPage} />
      <Route path="/lessons/:id" component={LessonViewerPage} />

      {/* Student routes */}
      <Route path="/student/login" component={StudentLoginPage} />
      <Route path="/student/dashboard" component={StudentDashboard} />

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
