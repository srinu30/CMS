import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";

// ✅ Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminRecruiters from "./pages/AdminRecruiters";
import AdminCandidates from "./pages/AdminCandidates";
import AdminReports from "./pages/AdminReports";
import AdminSettings from "./pages/AdminSettings";
import RecruiterSchedules from "./pages/RecruiterSchedules"; // ✅ Admin can view/manage recruiter schedules

// ✅ Recruiter Pages
import RecruiterDashboard from "./pages/RecruiterDashboard";
import RecruiterCandidates from "./pages/RecruiterCandidates";
import RecruiterReports from "./pages/RecruiterReports";
import RecruiterProfile from "./pages/RecruiterProfile";
import RecruiterSettings from "./pages/RecruiterSettings";
import Schedules from "./pages/Schedules"; // ✅ Recruiter's own schedules page

// ✅ Shared Pages
import Login from "./pages/Login";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// ✅ Protected Route Wrapper
function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role)
    return <Navigate to={user?.role === "admin" ? "/admin" : "/recruiter"} replace />;

  return <>{children}</>;
}

// ✅ All App Routes
function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Default Redirect */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === "admin" ? "/admin" : "/recruiter"} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === "admin" ? "/admin" : "/recruiter"} replace />
          ) : (
            <Login />
          )
        }
      />

      {/* ====================== ADMIN ROUTES ====================== */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/recruiters"
        element={
          <ProtectedRoute role="admin">
            <AdminRecruiters />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/candidates"
        element={
          <ProtectedRoute role="admin">
            <AdminCandidates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute role="admin">
            <AdminReports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute role="admin">
            <AdminSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/messages"
        element={
          <ProtectedRoute role="admin">
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute role="admin">
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/schedules"
        element={
          <ProtectedRoute role="admin">
            <RecruiterSchedules />
          </ProtectedRoute>
        }
      />

      {/* ====================== RECRUITER ROUTES ====================== */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute role="recruiter">
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/candidates"
        element={
          <ProtectedRoute role="recruiter">
            <RecruiterCandidates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/reports"
        element={
          <ProtectedRoute role="recruiter">
            <RecruiterReports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/profile"
        element={
          <ProtectedRoute role="recruiter">
            <RecruiterProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/settings"
        element={
          <ProtectedRoute role="recruiter">
            <RecruiterSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/messages"
        element={
          <ProtectedRoute role="recruiter">
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/notifications"
        element={
          <ProtectedRoute role="recruiter">
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/schedules"
        element={
          <ProtectedRoute role="recruiter">
            <Schedules />
          </ProtectedRoute>
        }
      />

      {/* ====================== CATCH-ALL ====================== */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

// ✅ Main App Wrapper
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
