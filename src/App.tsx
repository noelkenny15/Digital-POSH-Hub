import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { ToastContainer } from './components/ui/Primitives';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { CoursePlayerPage } from './pages/CoursePlayerPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { IcManagementPage } from './pages/IcManagementPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SessionsPage } from './pages/SessionsPage';
import {
  EmployeesPage,
  DepartmentsPage,
  ReportsPage,
  SettingsPage,
  ProfilePage,
} from './pages/HrAdminPages';
import {
  OrganizationsPage,
  PlatformUsersPage,
  SubscriptionsPage,
  AuditLogsPage,
  AiRoadmapPage,
} from './pages/SuperAdminPages';

function AppRouter() {
  const { activeView, currentUser, toasts, dismissToast } = useApp();

  if (activeView === 'public_home') {
    return (
      <>
        <LandingPage />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (activeView === 'login' || !currentUser) {
    return (
      <>
        <LoginPage />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardPage />;
      case 'organizations':
        return <OrganizationsPage />;
      case 'platform_users':
        return <PlatformUsersPage />;
      case 'subscriptions':
        return <SubscriptionsPage />;
      case 'audit_logs':
        return <AuditLogsPage />;
      case 'employees':
        return <EmployeesPage />;
      case 'departments':
        return <DepartmentsPage />;
      case 'courses':
        return <CoursesPage />;
      case 'course_player':
        return <CoursePlayerPage />;
      case 'assessments':
        return <AssessmentsPage />;
      case 'certificates':
        return <CertificatesPage />;
      case 'sessions':
        return <SessionsPage />;
      case 'simulator':
        return <SimulatorPage />;
      case 'policies':
        return <PoliciesPage />;
      case 'ic_management':
        return <IcManagementPage />;
      case 'reports':
        return <ReportsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'ai_roadmap':
        return <AiRoadmapPage />;
      case 'settings':
        return <SettingsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AppLayout>
      {renderView()}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
