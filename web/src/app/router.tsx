import { createBrowserRouter, Navigate } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { SafetyPage } from '../pages/SafetyPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { LoginPage } from '../pages/LoginPage';
import { ApplyPage } from '../pages/ApplyPage';
import { ForVolunteersPage } from '../pages/ForVolunteersPage';
import { HowItWorksPage } from '../pages/HowItWorksPage';
import { PendingPage } from '../pages/PendingPage';
import { PartnersPage } from '../pages/PartnersPage';
import { DistrictPage } from '../pages/DistrictPage';
import { AppShell } from '../components/layout/AppShell';
import { VolunteerHomePage } from '../pages/VolunteerHomePage';
import { ChildrenListPage } from '../pages/ChildrenListPage';
import { SyncPage } from '../pages/SyncPage';
import { MorePage } from '../pages/MorePage';
import { UrgentConcernPage } from '../pages/UrgentConcernPage';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';
import { CoordinatorDashboardPage } from '../pages/CoordinatorDashboardPage';
import { CoordinatorVolunteersPage } from '../pages/CoordinatorVolunteersPage';
import { CoordinatorGroupsPage } from '../pages/CoordinatorGroupsPage';
import { NewChildPage } from '../pages/NewChildPage';
import { ChildProfilePage } from '../pages/ChildProfilePage';
import { BaselineCheckPage } from '../pages/BaselineCheckPage';
import { TeachModePage } from '../pages/TeachModePage';
import { PlanOverviewPage } from '../pages/PlanOverviewPage';
import { QuickLogPage } from '../pages/QuickLogPage';
import { SafeguardingConsolePage } from '../pages/SafeguardingConsolePage';
import { PassportPrintPage } from '../pages/PassportPrintPage';
import { ReceiveMigrantChildPage } from '../pages/ReceiveMigrantChildPage';
import { DistrictAnalyticsPage } from '../pages/DistrictAnalyticsPage';
import { VerifyCertificatePage } from '../pages/VerifyCertificatePage';
import { AboutPage } from '../pages/AboutPage';
import { FeaturesPage } from '../pages/FeaturesPage';
import { ResourcesPage } from '../pages/ResourcesPage';
import { PartnerRegisterPage } from '../pages/PartnerRegisterPage';
import { PartnerDashboardPage } from '../pages/PartnerDashboardPage';
import { AdminPage } from '../pages/AdminPage';
import { ChildrenAttendancePage } from '../pages/ChildrenAttendancePage';
import { CoordinatorAttendancePage } from '../pages/CoordinatorAttendancePage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/safety',
    element: <SafetyPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPage />,
  },
  {
    path: '/partners',
    element: <PartnersPage />,
  },
  {
    path: '/partners/register',
    element: <PartnerRegisterPage />,
  },
  {
    path: '/partner/register',
    element: <PartnerRegisterPage />,
  },
  {
    path: '/partners/dashboard',
    element: <PartnerDashboardPage />,
  },
  {
    path: '/partner/dashboard',
    element: <PartnerDashboardPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '/features',
    element: <FeaturesPage />,
  },
  {
    path: '/volunteers',
    element: <ForVolunteersPage />,
  },
  {
    path: '/for-volunteers',
    element: <ForVolunteersPage />,
  },
  {
    path: '/how-it-works',
    element: <HowItWorksPage />,
  },
  {
    path: '/district',
    element: <DistrictPage />,
  },
  {
    path: '/resources',
    element: <ResourcesPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/apply',
    element: <ApplyPage />,
  },
  {
    path: '/pending',
    element: <PendingPage />,
  },
  {
    path: '/verify/cert/:certCode',
    element: <VerifyCertificatePage />,
  },
  {
    path: '/verify/:certCode',
    element: <VerifyCertificatePage />,
  },
  {
    path: '/print/passport/:childId',
    element: (
      <ProtectedRoute allowedRoles={['volunteer', 'coordinator', 'admin']}>
        <PassportPrintPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute allowedRoles={['volunteer', 'coordinator', 'admin']}>
        <AppShell userRole="volunteer" />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <VolunteerHomePage />,
      },
      {
        path: 'children',
        element: <ChildrenListPage />,
      },
      {
        path: 'attendance',
        element: <ChildrenAttendancePage />,
      },
      {
        path: 'children/new',
        element: <NewChildPage />,
      },
      {
        path: 'children/:id',
        element: <ChildProfilePage />,
      },
      {
        path: 'children/:id/baseline',
        element: <BaselineCheckPage />,
      },
      {
        path: 'plan/:date',
        element: <PlanOverviewPage />,
      },
      {
        path: 'teach/:planId',
        element: <TeachModePage />,
      },
      {
        path: 'log/:sessionId',
        element: <QuickLogPage />,
      },
      {
        path: 'sync',
        element: <SyncPage />,
      },
      {
        path: 'more',
        element: <MorePage />,
      },
      {
        path: 'transfer/receive',
        element: <ReceiveMigrantChildPage />,
      },
      {
        path: 'transfer',
        element: <ReceiveMigrantChildPage />,
      },
      {
        path: 'urgent',
        element: <UrgentConcernPage />,
      },
    ],
  },
  {
    path: '/coord',
    element: (
      <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
        <AppShell userRole="coordinator" />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <CoordinatorDashboardPage />,
      },
      {
        path: 'volunteers',
        element: <CoordinatorVolunteersPage />,
      },
      {
        path: 'attendance',
        element: <CoordinatorAttendancePage />,
      },
      {
        path: 'groups',
        element: <CoordinatorGroupsPage />,
      },
      {
        path: 'analytics',
        element: <DistrictAnalyticsPage />,
      },
      {
        path: 'urgent',
        element: <SafeguardingConsolePage />,
      },
    ],
  },
  {
    path: '/analytics',
    element: (
      <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
        <AppShell userRole="coordinator" />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DistrictAnalyticsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
