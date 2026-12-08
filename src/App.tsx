import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CampusProvider } from './context/CampusContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { FacultyDashboard } from './pages/dashboards/FacultyDashboard';
import { StudentDashboard } from './pages/dashboards/StudentDashboard';
import { PulseIntelligencePage } from './pages/PulseIntelligencePage';
import { StudentsPage } from './pages/StudentsPage';
import { FacultyPage } from './pages/FacultyPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { ClassesPage } from './pages/ClassesPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { AttendancePage } from './pages/AttendancePage';
import { TimetablePage } from './pages/TimetablePage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { EventsPage } from './pages/EventsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { LoginPage } from './pages/LoginPage';
import {
  AcademicRecordsPage,
  ClubsPage,
  ExaminationsPage,
  OpportunitiesPage,
} from './pages/AcademicSecondaryPages';
import {
  AuditLogsPage,
  NotificationsPage,
  ProfilePage,
  SettingsPage,
  UserManagementPage,
} from './pages/AccountAdminPages';

function RoleHomeDashboard() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'faculty') return <FacultyDashboard />;
  if (user.role === 'student') return <StudentDashboard />;
  return <AdminDashboard />;
}

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedShell>
            <RoleHomeDashboard />
          </ProtectedShell>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedShell>
            <ProfilePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedShell>
            <NotificationsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/students"
        element={
          <ProtectedShell>
            <StudentsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/faculty"
        element={
          <ProtectedShell>
            <FacultyPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/departments"
        element={
          <ProtectedShell>
            <DepartmentsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/classes"
        element={
          <ProtectedShell>
            <ClassesPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/subjects"
        element={
          <ProtectedShell>
            <SubjectsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/timetable"
        element={
          <ProtectedShell>
            <TimetablePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/attendance"
        element={
          <ProtectedShell>
            <AttendancePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/assignments"
        element={
          <ProtectedShell>
            <AssignmentsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/examinations"
        element={
          <ProtectedShell>
            <ExaminationsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/records"
        element={
          <ProtectedShell>
            <AcademicRecordsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/announcements"
        element={
          <ProtectedShell>
            <AnnouncementsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/events"
        element={
          <ProtectedShell>
            <EventsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/clubs"
        element={
          <ProtectedShell>
            <ClubsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/opportunities"
        element={
          <ProtectedShell>
            <OpportunitiesPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/pulse-ai"
        element={
          <ProtectedShell>
            <PulseIntelligencePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedShell>
            <AnalyticsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedShell>
            <UserManagementPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedShell>
            <SettingsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/audit-logs"
        element={
          <ProtectedShell>
            <AuditLogsPage />
          </ProtectedShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CampusProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </CampusProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
