import { createBrowserRouter } from 'react-router';
import { AppShell } from '../components/AppShell';
import { AdminHomePage } from '../features/admin/AdminHomePage';
import { AdminOrganizationPage } from '../features/admin/AdminOrganizationPage';
import { AdminUserPage } from '../features/admin/AdminUserPage';
import { AdminUsersPage } from '../features/admin/AdminUsersPage';
import { RequireSuperAdmin } from '../features/admin/RequireSuperAdmin';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { VerifyEmailPage } from '../features/auth/VerifyEmailPage';
import { RequireAuth } from '../features/auth/RequireAuth';
import { BillingPage } from '../features/billing/BillingPage';
import { HomePage } from '../features/home/HomePage';
import { InvitationPage } from '../features/invitations/InvitationPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { OrgHomePage } from '../features/orgs/OrgHomePage';
import { OrgSettingsPage } from '../features/orgs/OrgSettingsPage';
import { OrgsPage } from '../features/orgs/OrgsPage';
import { RequireOrg } from '../features/orgs/RequireOrg';
import { ProfilePage } from '../features/profile/ProfilePage';
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { TaskDetailPage } from '../features/tasks/TaskDetailPage';
import { TeamDetailPage } from '../features/teams/TeamDetailPage';
import { TeamsPage } from '../features/teams/TeamsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'invitations/:token', element: <InvitationPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'orgs', element: <OrgsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          {
            path: 'orgs/:orgSlug',
            element: <RequireOrg />,
            children: [
              { index: true, element: <OrgHomePage /> },
              { path: 'settings', element: <OrgSettingsPage /> },
              { path: 'billing', element: <BillingPage /> },
              { path: 'projects', element: <ProjectsPage /> },
              { path: 'projects/:projectId', element: <ProjectDetailPage /> },
              { path: 'projects/:projectId/tasks/:taskId', element: <TaskDetailPage /> },
              { path: 'teams', element: <TeamsPage /> },
              { path: 'teams/:teamId', element: <TeamDetailPage /> },
              { path: 'notifications', element: <NotificationsPage /> },
            ],
          },
          {
            element: <RequireSuperAdmin />,
            children: [
              { path: 'admin', element: <AdminHomePage /> },
              { path: 'admin/organizations/:organizationId', element: <AdminOrganizationPage /> },
              { path: 'admin/users', element: <AdminUsersPage /> },
              { path: 'admin/users/:userId', element: <AdminUserPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
