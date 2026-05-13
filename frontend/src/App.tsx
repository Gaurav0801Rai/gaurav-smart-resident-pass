import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";

import ResidentDashboard from "@/pages/resident/dashboard";
import VisitorsPage from "@/pages/resident/visitors";
import CreatePassPage from "@/pages/resident/create-pass";
import PassDetailPage from "@/pages/resident/pass-detail";
import ComplaintsPage from "@/pages/resident/complaints";
import RaiseComplaintPage from "@/pages/resident/raise-complaint";
import ProfilePage from "@/pages/resident/profile";

import GuardDashboard from "@/pages/guard/dashboard";
import GuardActiveVisitors from "@/pages/guard/active-visitors";
import GuardVisitorLogs from "@/pages/guard/visitor-logs";
import GuardProfile from "@/pages/guard/profile";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminComplaints from "@/pages/admin/complaints";
import AdminVisitors from "@/pages/admin/visitors";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function ProtectedRoute({
  component: Component,
  allowedRoles,
}: {
  component: React.ComponentType;
  allowedRoles: Array<"resident" | "guard" | "admin">;
}) {
  const { role } = useAuth();
  const [, setLocation] = useLocation();

  if (!role) {
    setLocation("/");
    return null;
  }
  if (!allowedRoles.includes(role)) {
    setLocation("/");
    return null;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />

      {/* Resident Routes */}
      <Route path="/resident/dashboard">
        {() => <ProtectedRoute component={ResidentDashboard} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/visitors/new">
        {() => <ProtectedRoute component={CreatePassPage} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/visitors/:passId">
        {() => <ProtectedRoute component={PassDetailPage} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/visitors">
        {() => <ProtectedRoute component={VisitorsPage} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/complaints/new">
        {() => <ProtectedRoute component={RaiseComplaintPage} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/complaints">
        {() => <ProtectedRoute component={ComplaintsPage} allowedRoles={["resident"]} />}
      </Route>
      <Route path="/resident/profile">
        {() => <ProtectedRoute component={ProfilePage} allowedRoles={["resident"]} />}
      </Route>

      {/* Guard Routes */}
      <Route path="/guard/dashboard">
        {() => <ProtectedRoute component={GuardDashboard} allowedRoles={["guard"]} />}
      </Route>
      <Route path="/guard/scan">
        {() => <ProtectedRoute component={GuardDashboard} allowedRoles={["guard"]} />}
      </Route>
      <Route path="/guard/active">
        {() => <ProtectedRoute component={GuardActiveVisitors} allowedRoles={["guard"]} />}
      </Route>
      <Route path="/guard/logs">
        {() => <ProtectedRoute component={GuardVisitorLogs} allowedRoles={["guard"]} />}
      </Route>
      <Route path="/guard/profile">
        {() => <ProtectedRoute component={GuardProfile} allowedRoles={["guard"]} />}
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/dashboard">
        {() => <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />}
      </Route>
      <Route path="/admin/complaints">
        {() => <ProtectedRoute component={AdminComplaints} allowedRoles={["admin"]} />}
      </Route>
      <Route path="/admin/visitors">
        {() => <ProtectedRoute component={AdminVisitors} allowedRoles={["admin"]} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
