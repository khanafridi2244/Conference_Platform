import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import { canRestoreHomeScrollInSpa } from './utils/homeScroll';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { BuilderPage } from './pages/BuilderPage';
import { PublicSitePage } from './pages/PublicSitePage';
import { PaymentVerifyPage } from './pages/PaymentVerifyPage';
import { FindMyTicketPage } from './pages/FindMyTicketPage';
import { Conference } from './templates/conference/Conference';
import { TechAndInnovation } from './templates/tech-and-innovation/TechAndInnovation';
import { EducationSummit } from './templates/education-summit/EducationSummit';
import { HealthCare } from './templates/health-care/HealthCare';
import { TemplatePreviewShell } from './components/layout/TemplatePreviewShell';

// Super Admin Layout and Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminOrganizersPage } from './pages/admin/AdminOrganizersPage';
import { AdminWebsitesPage } from './pages/admin/AdminWebsitesPage';
import { AdminTemplatesPage } from './pages/admin/AdminTemplatesPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-page">
        <div className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const SuperAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isSuperAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-page">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isSuperAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const PlatformLayout: React.FC = () => {
  const location = useLocation();
  // Home, Register, Login, Dashboard, and Password Recovery pages use the cohesive Confera style
  const isCustomHeaderPage =
    location.pathname === '/' ||
    location.pathname === '/register' ||
    location.pathname === '/login' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password' ||
    location.pathname === '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-surface-page">
      {/* Hide the top global navbar on pages with their own dedicated Confera navbar */}
      {!isCustomHeaderPage && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const navigationType = useNavigationType();
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const navEntry = performance.getEntriesByType?.('navigation')?.[0] as PerformanceNavigationTiming | undefined;
    const isPageReload = isFirstMountRef.current && navEntry?.type === 'reload';
    isFirstMountRef.current = false;

    // On a browser page refresh, clear any stale #hash (e.g. /#templates) and always start at the top
    if (isPageReload) {
      if (window.location.hash) {
        window.history.replaceState(null, '', pathname + search);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      const raf = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      });
      return () => cancelAnimationFrame(raf);
    }

    if (hash) {
      const targetId = hash.slice(1);
      const raf = requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        // Remove the hash after scrolling so refreshing later stays at the top
        if (pathname === '/') {
          window.history.replaceState(null, '', pathname + search);
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    // Preserve homepage scroll position only when returning via in-app Back/Forward (POP)
    if (pathname === '/' && navigationType === 'POP' && canRestoreHomeScrollInSpa()) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search, hash, navigationType]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* Public standalone event site views */}
          <Route path="/sites/:slug" element={<PublicSitePage />} />
          <Route path="/sites/:slug/find-my-ticket" element={<FindMyTicketPage />} />
          <Route path="/payment/verify" element={<PaymentVerifyPage />} />
          <Route path="/find-my-ticket" element={<FindMyTicketPage />} />
          <Route
            path="/templates/design-conference"
            element={
              <TemplatePreviewShell templateKey="design-conference" templateName="Design Conference">
                <Conference isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />
          <Route
            path="/templates/music-festival"
            element={
              <TemplatePreviewShell templateKey="music-festival" templateName="Tech And Innovation">
                <TechAndInnovation isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />
          <Route
            path="/templates/tech-and-innovation"
            element={
              <TemplatePreviewShell templateKey="music-festival" templateName="Tech And Innovation">
                <TechAndInnovation isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />
          <Route
            path="/templates/education-summit"
            element={
              <TemplatePreviewShell templateKey="education-summit" templateName="Education Summit">
                <EducationSummit isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />
          <Route
            path="/templates/health-care"
            element={
              <TemplatePreviewShell templateKey="exhibition-trade-show" templateName="Health Care">
                <HealthCare isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />
          <Route
            path="/templates/exhibition-trade-show"
            element={
              <TemplatePreviewShell templateKey="exhibition-trade-show" templateName="Health Care">
                <HealthCare isLivePreview={true} />
              </TemplatePreviewShell>
            }
          />

          {/* Dedicated Fullscreen Website Builder Studio Workspace */}
          <Route
            path="/builder/:tenantId"
            element={
              <ProtectedRoute>
                <BuilderPage />
              </ProtectedRoute>
            }
          />

          {/* Dedicated Super Admin Dashboard Workspace */}
          <Route
            path="/admin"
            element={
              <SuperAdminRoute>
                <AdminLayout />
              </SuperAdminRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="organizers" element={<AdminOrganizersPage />} />
            <Route path="websites" element={<AdminWebsitesPage />} />
            <Route path="templates" element={<AdminTemplatesPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          {/* Central Platform Views with standard navigation & footer */}
          <Route path="/*" element={<PlatformLayout />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
