import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { ThemeProvider } from '@/src/context/ThemeContext';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { WorkspaceProvider } from '@/src/context/WorkspaceContext';
import { NotificationProvider } from '@/src/context/NotificationContext';
import { AppShell } from '@/src/components/layout/AppShell';
import { ToastContainer } from '@/src/components/ui/Toast';

import { LandingPage } from '@/src/pages/LandingPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { SignupPage } from '@/src/pages/SignupPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { ProjectsPage } from '@/src/pages/ProjectsPage';
import { ProjectDetailPage } from '@/src/pages/ProjectDetailPage';
import { DeliveryPage } from '@/src/pages/DeliveryPage';
import { SprintsPage } from '@/src/pages/SprintsPage';
import { PullRequestsPage } from '@/src/pages/PullRequestsPage';
import { QualityPage } from '@/src/pages/QualityPage';
import { CICDPage } from '@/src/pages/CICDPage';
import { TeamsPage } from '@/src/pages/TeamsPage';
import { TeamDetailPage } from '@/src/pages/TeamDetailPage';
import { RisksPage } from '@/src/pages/RisksPage';
import { CopilotPage } from '@/src/pages/CopilotPage';
import { ReportsPage } from '@/src/pages/ReportsPage';
import { ReportDetailPage } from '@/src/pages/ReportDetailPage';
import { IntegrationsPage } from '@/src/pages/IntegrationsPage';
import { SettingsPage } from '@/src/pages/SettingsPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';

function getSafeRedirect(raw: string | null): string {
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return '/dashboard';
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    const target = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />;
  }
  return <AppShell>{children}</AppShell>;
}

function PublicAuthRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  if (isAuthenticated) {
    const target = getSafeRedirect(searchParams.get('redirect'));
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <PublicAuthRoute>
            <LoginPage />
          </PublicAuthRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicAuthRoute>
            <SignupPage />
          </PublicAuthRoute>
        }
      />

      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
      <Route path="/projects/:projectId" element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />
      <Route path="/delivery" element={<ProtectedRoute><DeliveryPage /></ProtectedRoute>} />
      <Route path="/sprints" element={<ProtectedRoute><SprintsPage /></ProtectedRoute>} />
      <Route path="/pull-requests" element={<ProtectedRoute><PullRequestsPage /></ProtectedRoute>} />
      <Route path="/quality" element={<ProtectedRoute><QualityPage /></ProtectedRoute>} />
      <Route path="/cicd" element={<ProtectedRoute><CICDPage /></ProtectedRoute>} />
      <Route path="/teams" element={<ProtectedRoute><TeamsPage /></ProtectedRoute>} />
      <Route path="/teams/:teamId" element={<ProtectedRoute><TeamDetailPage /></ProtectedRoute>} />
      <Route path="/risks" element={<ProtectedRoute><RisksPage /></ProtectedRoute>} />
      <Route path="/copilot" element={<ProtectedRoute><CopilotPage /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
      <Route path="/reports/:reportId" element={<ProtectedRoute><ReportDetailPage /></ProtectedRoute>} />
      <Route path="/integrations" element={<ProtectedRoute><IntegrationsPage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AuthProvider>
          <WorkspaceProvider>
            <BrowserRouter>
              <AppRoutes />
              <ToastContainer />
            </BrowserRouter>
          </WorkspaceProvider>
        </AuthProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}
