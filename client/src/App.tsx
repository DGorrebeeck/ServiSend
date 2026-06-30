import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./store/auth";
import SignInPage from "./pages/auth/SignInPage";
import SignUpPage from "./pages/auth/SignUpPage";
import OnboardPage from "./pages/auth/OnboardPage";
import SitePage from "./pages/site/SitePage";
import DashboardLayout from "./components/layout/DashboardLayout";
import HomePage from "./pages/dashboard/HomePage";
import JobsPage from "./pages/dashboard/JobsPage";
import CustomersPage from "./pages/dashboard/CustomersPage";
import ClientsPage from "./pages/dashboard/ClientsPage";
import ClientEditorPage from "./pages/dashboard/ClientEditorPage";
import TeamPage from "./pages/dashboard/TeamPage";
import WebsitePage from "./pages/dashboard/WebsitePage";
import SettingsPage from "./pages/dashboard/SettingsPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const initializing = useAuthStore((s) => s.initializing);

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return session ? <>{children}</> : <Navigate to="/signin" replace />;
}

function RequireSuperAdmin({ children }: { children: React.ReactNode }) {
  const isSuperAdmin = useAuthStore((s) => s.isSuperAdmin);
  const initializing = useAuthStore((s) => s.initializing);
  if (initializing) return null;
  return isSuperAdmin ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/onboard" element={<RequireAuth><OnboardPage /></RequireAuth>} />
        <Route path="/site/:slug" element={<SitePage />} />

        {/* Authenticated dashboard */}
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardLayout />
            </RequireAuth>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="clients" element={<RequireSuperAdmin><ClientsPage /></RequireSuperAdmin>} />
          <Route path="clients/:id" element={<RequireSuperAdmin><ClientEditorPage /></RequireSuperAdmin>} />
          <Route path="team" element={<TeamPage />} />
          <Route path="website" element={<WebsitePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
