import React, { Suspense, lazy } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { MainLayout } from './layouts/MainLayout';
import { Spinner } from './components/ui/Spinner';

// Public Auth Pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

// Protected Core Pages
const ProfileSetupPage = lazy(() => import('./pages/profile/ProfileSetupPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const GroupsPage = lazy(() => import('./pages/groups/GroupsPage'));
const CreateGroupPage = lazy(() => import('./pages/groups/CreateGroupPage'));
const GroupDetailPage = lazy(() => import('./pages/groups/GroupDetailPage'));
const EditGroupPage = lazy(() => import('./pages/groups/EditGroupPage'));

const MaterialsPage = lazy(() => import('./pages/materials/MaterialsPage'));
const UploadMaterialPage = lazy(() => import('./pages/materials/UploadMaterialPage'));
const MaterialDetailPage = lazy(() => import('./pages/materials/MaterialDetailPage'));

const DiscussionsPage = lazy(() => import('./pages/discussions/DiscussionsPage'));
const CreateDiscussionPage = lazy(() => import('./pages/discussions/CreateDiscussionPage'));
const DiscussionDetailPage = lazy(() => import('./pages/discussions/DiscussionDetailPage'));
const EditDiscussionPage = lazy(() => import('./pages/discussions/EditDiscussionPage'));

const PartnersPage = lazy(() => import('./pages/partners/PartnersPage'));
const PartnerRequestsPage = lazy(() => import('./pages/partners/PartnerRequestsPage'));
const UserProfilePage = lazy(() => import('./pages/profile/UserProfilePage'));

const TasksPage = lazy(() => import('./pages/tasks/TasksPage'));
const TaskCalendarPage = lazy(() => import('./pages/tasks/TaskCalendarPage'));

const MessagesPage = lazy(() => import('./pages/messages/MessagesPage'));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));

// Admin Pages
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminGroupsPage = lazy(() => import('./pages/admin/AdminGroupsPage'));
const AdminContentPage = lazy(() => import('./pages/admin/AdminContentPage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));

// Fallback
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ProtectedRoute({ children, allowIncompleteProfile = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Spinner fullScreen label="Loading session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    !allowIncompleteProfile &&
    user.isProfileSetup === false &&
    location.pathname !== '/profile-setup'
  ) {
    return <Navigate to="/profile-setup" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Spinner fullScreen label="Loading..." />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Spinner fullScreen label="Verifying access..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Suspense fallback={<Spinner fullScreen label="Loading page..." />}>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public routes */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />

        {/* Onboarding */}
        <Route
          path="/profile-setup"
          element={
            <ProtectedRoute allowIncompleteProfile>
              <ProfileSetupPage />
            </ProtectedRoute>
          }
        />

        {/* Protected routes inside 3-column MainLayout */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Groups */}
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/create" element={<CreateGroupPage />} />
          <Route path="/groups/:id" element={<GroupDetailPage />} />
          <Route path="/groups/:id/edit" element={<EditGroupPage />} />

          {/* Materials */}
          <Route path="/materials" element={<MaterialsPage />} />
          <Route path="/materials/upload" element={<UploadMaterialPage />} />
          <Route path="/materials/:id" element={<MaterialDetailPage />} />

          {/* Discussions */}
          <Route path="/discussions" element={<DiscussionsPage />} />
          <Route path="/discussions/create" element={<CreateDiscussionPage />} />
          <Route path="/discussions/:id" element={<DiscussionDetailPage />} />
          <Route path="/discussions/:id/edit" element={<EditDiscussionPage />} />

          {/* Partners & Users */}
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/partners/requests" element={<PartnerRequestsPage />} />
          <Route path="/users/:id" element={<UserProfilePage />} />

          {/* Tasks */}
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/calendar" element={<TaskCalendarPage />} />

          {/* Messaging & Notifications */}
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/messages/:conversationId" element={<MessagesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />

          {/* Account */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUsersPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/groups"
            element={
              <AdminRoute>
                <AdminGroupsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/content"
            element={
              <AdminRoute>
                <AdminContentPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <AdminRoute>
                <AdminReportsPage />
              </AdminRoute>
            }
          />
        </Route>

        {/* 404 */}
        <Route path="/not-found" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                className:
                  '!bg-surface !text-text !border !border-border !shadow-lg !rounded-xl !text-sm',
              }}
            />
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
