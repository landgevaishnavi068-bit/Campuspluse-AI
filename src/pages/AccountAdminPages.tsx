import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bell, CheckCheck, RefreshCw, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { AuditLog, UserRole } from '../types/campus';

const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(5),
  designation: z.string().min(2),
  bio: z.string().max(300).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const { user, updateCurrentUser } = useAuth();
  const { showToast } = useToast();

  const { register, handleSubmit } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema) as any,
    values: {
      name: user?.name || '',
      phone: user?.phone || '',
      designation: user?.designation || '',
      bio: user?.bio || '',
    },
  });

  if (!user) return null;

  const onSubmit = (values: ProfileForm) => {
    updateCurrentUser(values);
    showToast('Profile Updated', 'Your account details have been saved.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="My Profile"
        breadcrumb="Main / My Profile"
        description="Manage your institutional profile, contact information, and role metadata."
      />

      <DashboardCard>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 mb-6 border-b border-[#E8ECF2] dark:border-slate-800">
          <Avatar name={user.name} avatarKey={user.avatarKey} size="xl" />
          <div>
            <h2 className="text-lg font-bold text-[#202936] dark:text-white">{user.name}</h2>
            <p className="text-xs font-medium text-[#4779E8]">{user.designation}</p>
            <p className="text-xs text-[#788392] dark:text-slate-400 mt-1">
              {user.email} · {user.collegeName}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input {...register('name')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone Number</label>
              <input {...register('phone')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Designation / Program</label>
            <input {...register('designation')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Bio</label>
            <textarea rows={3} {...register('bio')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div className="pt-2 flex justify-end">
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold">
              Save Profile Changes
            </button>
          </div>
        </form>
      </DashboardCard>
    </div>
  );
}

export function NotificationsPage() {
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useCampus();
  const { showToast } = useToast();

  if (!user) return null;

  const visible = notifications.filter((n) => n.targetRoles.includes(user.role));

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Notifications"
        breadcrumb="Main / Notifications"
        description="Alerts for attendance compliance, assignment deadlines, exams, and campus events."
        actions={
          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead(user.role);
              showToast('Notifications Cleared', 'All notifications marked as read.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <CheckCheck className="w-4 h-4 text-[#239F91]" />
            <span>Mark All Read</span>
          </button>
        }
      />

      <DashboardCard noPadding>
        <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800">
          {visible.map((item) => (
            <div
              key={item.id}
              className={`p-4 flex items-start justify-between gap-4 ${
                !item.read ? 'bg-[#DCEFF5]/25 dark:bg-sky-950/20' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EEF2F8] dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-[#4779E8]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#202936] dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#788392] dark:text-slate-400 mt-0.5">
                    {item.message}
                  </p>
                  <p className="text-[11px] text-[#788392] mt-1">
                    {item.category} · {item.timestamp}
                  </p>
                </div>
              </div>
              {!item.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(item.id)}
                  className="text-[11px] font-semibold text-[#239F91] hover:underline shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
}

export function SettingsPage() {
  const { user } = useAuth();
  const { settings, updateSettings, resetDemoData } = useCampus();
  const { showToast } = useToast();

  const isAdmin = user?.role === 'admin';

  const { register, handleSubmit } = useForm({
    values: {
      collegeName: settings.collegeName,
      academicYear: settings.academicYear,
      currentTerm: settings.currentTerm,
      attendanceThreshold: settings.attendanceThreshold,
    },
  });

  const onSubmit = (values: {
    collegeName: string;
    academicYear: string;
    currentTerm: string;
    attendanceThreshold: number;
  }) => {
    updateSettings({
      ...values,
      attendanceThreshold: Number(values.attendanceThreshold),
    });
    showToast('Settings Updated', 'Institutional preferences saved.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="College Settings"
        breadcrumb="Administration / Settings"
        description="Configure academic term metadata, attendance compliance thresholds, and demo workspace state."
      />

      <DashboardCard title="Institutional Configuration">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Institution Name</label>
              <input
                disabled={!isAdmin}
                {...register('collegeName')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Academic Year</label>
              <input
                disabled={!isAdmin}
                {...register('academicYear')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Current Term</label>
              <input
                disabled={!isAdmin}
                {...register('currentTerm')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Min Attendance Threshold (%)</label>
              <input
                type="number"
                disabled={!isAdmin}
                {...register('attendanceThreshold')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-60"
              />
            </div>
          </div>

          {isAdmin && (
            <div className="pt-2 flex justify-end">
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold">
                Save Configuration
              </button>
            </div>
          )}
        </form>
      </DashboardCard>

      <DashboardCard title="Demo Workspace Maintenance" subtitle="Restore initial CampusPulse Demo University records">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#788392] dark:text-slate-400">
            Resetting restores all sample students, faculty, attendance logs, and assignments back to their baseline values.
          </p>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast('Demo Data Reset', 'Sample campus records restored to defaults.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-xs font-semibold hover:bg-[#EEF2F8] dark:hover:bg-slate-800 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </DashboardCard>
    </div>
  );
}

export function UserManagementPage() {
  const { faculty, students } = useCampus();
  const { loginAsDemo } = useAuth();
  const { showToast } = useToast();

  const accounts = [
    { id: 'usr-admin', name: 'Dr. Julian Mercer', email: 'j.mercer@campuspulse.edu', role: 'admin' as UserRole, dept: 'Central Administration' },
    ...faculty.map((f) => ({
      id: f.id,
      name: f.name,
      email: f.email,
      role: 'faculty' as UserRole,
      dept: f.departmentName,
    })),
    ...students.slice(0, 5).map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      role: 'student' as UserRole,
      dept: s.departmentName,
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User & Role Management"
        breadcrumb="Administration / User Management"
        description="Inspect role-based access control claims across administrators, faculty, and students."
      />
      <DashboardCard noPadding>
        <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800">
          {accounts.map((acc) => (
            <div key={acc.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#EEF2F8] dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4 text-[#4779E8]" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[#202936] dark:text-slate-100 truncate">{acc.name}</p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 truncate">
                    {acc.email} · {acc.dept}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge label={acc.role.toUpperCase()} tone={acc.role === 'admin' ? 'success' : acc.role === 'faculty' ? 'info' : 'neutral'} />
                <button
                  type="button"
                  onClick={() => {
                    loginAsDemo(acc.role);
                    showToast('Role Preview Active', `Switched session to ${acc.role} role.`);
                  }}
                  className="text-[11px] font-semibold text-[#239F91] hover:underline"
                >
                  Preview Role
                </button>
              </div>
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
}

export function AuditLogsPage() {
  const { auditLogs } = useCampus();

  const columns: ColumnDef<AuditLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortValue: (r) => r.timestamp,
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.timestamp}</span>,
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.actor}</p>
          <p className="text-[11px] text-[#788392] capitalize">{r.role}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => <span className="font-medium">{r.action}</span>,
    },
    {
      key: 'resource',
      header: 'Resource Path',
      render: (r) => <span className="font-mono text-[11px] text-[#788392]">{r.resource}</span>,
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (r) => <StatusBadge label={r.outcome} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & Audit Logs"
        breadcrumb="Administration / Audit Logs"
        description="Immutable log of administrative mutations, attendance commits, and RBAC enforcement events."
      />
      <DashboardCard noPadding>
        <DataTable
          data={auditLogs}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search actor, action, resource..."
          searchableText={(r) => `${r.actor} ${r.action} ${r.resource} ${r.outcome}`}
        />
      </DashboardCard>
    </div>
  );
}
