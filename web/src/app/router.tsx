import { createBrowserRouter, Navigate } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { SafetyPage } from '../pages/SafetyPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { LoginPage } from '../pages/LoginPage';
import { ApplyPage } from '../pages/ApplyPage';
import { PendingPage } from '../pages/PendingPage';
import { PartnersPage } from '../pages/PartnersPage';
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
import { ChildTransferPage } from '../pages/ChildTransferPage';
import { StateAnalyticsPage } from '../pages/StateAnalyticsPage';
import { CertificateVerifyPage } from '../pages/CertificateVerifyPage';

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
    path: '/analytics',
    element: <StateAnalyticsPage />,
  },
  {
    path: '/verify-certificate',
    element: <CertificateVerifyPage />,
  },
  {
    path: '/verify/:certId',
    element: <CertificateVerifyPage />,
  },
  {
    path: '/about',
    element: <PartnersPage />,
  },
  {
    path: '/volunteers',
    element: <ApplyPage />,
  },
  {
    path: '/resources',
    element: <PartnersPage />,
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
        path: 'children/new',
        element: <NewChildPage />,
      },
      {
        path: 'transfer',
        element: <ChildTransferPage />,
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
        path: 'analytics',
        element: <StateAnalyticsPage />,
      },
      {
        path: 'partners',
        element: <PartnersPage />,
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
        path: 'groups',
        element: <CoordinatorGroupsPage />,
      },
      {
        path: 'urgent',
        element: <SafeguardingConsolePage />,
      },
      {
        path: 'analytics',
        element: <StateAnalyticsPage />,
      },
      {
        path: 'partners',
        element: <PartnersPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
