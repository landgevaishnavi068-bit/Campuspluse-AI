import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CalendarClock,
  ClipboardCheck,
  Edit3,
  FileCheck2,
  GraduationCap,
  MapPin,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ATTENDANCE_OVERVIEW_PERIODS } from '../../data/campusSeed';
import { useAuth } from '../../context/AuthContext';
import { useCampus } from '../../context/CampusContext';
import { Avatar } from '../../components/ui/Avatar';
import { CalendarWidget } from '../../components/ui/CalendarWidget';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { StudentRecord } from '../../types/campus';

const ATTENDANCE_COLORS = [
  { key: 'Present', color: '#239F91' },
  { key: 'Absent', color: '#E15260' },
  { key: 'Late', color: '#F59E0B' },
  { key: 'Half Day', color: '#4779E8' },
];

const EVENT_ACCENT_BAR: Record<string, string> = {
  teal: 'bg-[#239F91]',
  blue: 'bg-[#4779E8]',
  purple: 'bg-[#8054D9]',
  amber: 'bg-amber-500',
};

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { students, departments, announcements, events, activities } = useCampus();
  const [period, setPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Weekly');

  const totalStudents = useMemo(
    () => departments.reduce((sum, d) => sum + d.studentCount, 0),
    [departments]
  );
  const totalFaculty = useMemo(
    () => departments.reduce((sum, d) => sum + d.facultyCount, 0),
    [departments]
  );
  const activeCourses = useMemo(
    () => departments.reduce((sum, d) => sum + d.activeCourses, 0),
    [departments]
  );

  const attendancePeriod = ATTENDANCE_OVERVIEW_PERIODS[period];
  const chartData = useMemo(
    () => [
      { name: 'Present', value: attendancePeriod.present, color: '#239F91' },
      { name: 'Absent', value: attendancePeriod.absent, color: '#E15260' },
      { name: 'Late', value: attendancePeriod.late, color: '#F59E0B' },
      { name: 'Half Day', value: attendancePeriod.halfDay, color: '#4779E8' },
    ],
    [attendancePeriod]
  );

  const presentRate = ((attendancePeriod.present / attendancePeriod.totalRecords) * 100).toFixed(1);

  const studentColumns: ColumnDef<StudentRecord>[] = useMemo(
    () => [
      {
        key: 'admissionNumber',
        header: 'Admission No.',
        sortable: true,
        sortValue: (row) => row.admissionNumber,
        render: (row) => (
          <span className="font-mono text-xs text-[#475569] dark:text-slate-300 tabular-nums">
            {row.admissionNumber}
          </span>
        ),
      },
      {
        key: 'name',
        header: 'Student Name',
        sortable: true,
        sortValue: (row) => row.name,
        render: (row) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.name} avatarKey={row.avatarKey} size="xs" />
            <div className="min-w-0">
              <p className="font-medium text-[#202936] dark:text-slate-100 truncate">{row.name}</p>
              <p className="text-[11px] text-[#788392] dark:text-slate-400 truncate">
                {row.departmentName}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'className',
        header: 'Class',
        sortable: true,
        sortValue: (row) => row.className,
        render: (row) => (
          <span className="font-medium text-[#202936] dark:text-slate-200">{row.className}</span>
        ),
      },
      {
        key: 'attendancePercentage',
        header: 'Attendance',
        align: 'right',
        sortable: true,
        sortValue: (row) => row.attendancePercentage,
        render: (row) => (
          <span
            className={`font-mono font-semibold tabular-nums ${
              row.attendancePercentage < 75
                ? 'text-[#D93848] dark:text-rose-400'
                : 'text-[#202936] dark:text-slate-100'
            }`}
          >
            {row.attendancePercentage.toFixed(1)}%
          </span>
        ),
      },
      {
        key: 'cgpa',
        header: 'CGPA',
        align: 'right',
        sortable: true,
        sortValue: (row) => row.cgpa,
        render: (row) => (
          <span className="font-mono font-semibold text-[#202936] dark:text-slate-100 tabular-nums">
            {row.cgpa.toFixed(2)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Academic Status',
        sortable: true,
        sortValue: (row) => row.status,
        render: (row) => <StatusBadge label={row.status} />,
      },
    ],
    []
  );

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Manage your campus operations, academics, and student activities from one centralized platform."
        actions={
          <button
            type="button"
            onClick={() => navigate('/pulse-ai')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8054D9] hover:bg-[#6E42C7] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask Pulse Intelligence</span>
          </button>
        }
      />

      {/* ROW 1: Admin Profile Card + 4 Pastel Stat Cards | Attendance Overview Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Administrator Profile Card */}
          <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <Avatar name={user.name} avatarKey={user.avatarKey} size="xl" />
                <span className="text-[11px] font-semibold text-[#239F91] capitalize">
                  {user.role}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#202936] dark:text-white mt-4 leading-snug">
                {user.name}
              </h2>
              <p className="text-xs font-medium text-[#4779E8] dark:text-sky-400 mt-0.5">
                {user.designation}
              </p>
              <p className="text-xs text-[#788392] dark:text-slate-400 mt-2">
                {user.collegeName}
              </p>
              <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1">
                {user.departmentName}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#E8ECF2] dark:border-slate-800">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-xs font-semibold text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#239F91]" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* 4 Colorful Pastel Stat Cards */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              title="Total Students"
              value={totalStudents.toLocaleString()}
              icon={GraduationCap}
              variant="blue"
              trend="+4.2%"
              subtitle="vs last term"
              onClick={() => navigate('/students')}
            />
            <StatCard
              title="Total Faculty"
              value={totalFaculty}
              icon={Users}
              variant="green"
              trend="+3"
              subtitle="new hires"
              onClick={() => navigate('/faculty')}
            />
            <StatCard
              title="Total Departments"
              value={departments.length}
              icon={Building2}
              variant="purple"
              subtitle="100% accredited"
              onClick={() => navigate('/departments')}
            />
            <StatCard
              title="Active Courses"
              value={activeCourses}
              icon={BookOpen}
              variant="rose"
              trend="+6"
              subtitle="Winter term"
              onClick={() => navigate('/subjects')}
            />
          </div>
        </div>

        {/* Right Section: Attendance Overview Donut Chart */}
        <DashboardCard
          title="Attendance Overview"
          subtitle="Campus-wide attendance breakdown"
          className="xl:col-span-5"
          action={
            <select
              aria-label="Attendance overview period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as 'Weekly' | 'Monthly' | 'Yearly')}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#EEF2F8] dark:bg-slate-800 border border-[#E8ECF2] dark:border-slate-700 rounded-lg text-[#202936] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#239F91]/30"
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center h-full">
            <div className="sm:col-span-6 h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => Number(val).toLocaleString()}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E8ECF2',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-[#202936] dark:text-white tabular-nums">
                  {presentRate}%
                </span>
                <span className="text-[11px] text-[#788392] dark:text-slate-400">Present</span>
              </div>
            </div>

            <div className="sm:col-span-6 space-y-2.5">
              {ATTENDANCE_COLORS.map((item) => {
                const match = chartData.find((d) => d.name === item.key);
                const val = match?.value ?? 0;
                const pct = ((val / attendancePeriod.totalRecords) * 100).toFixed(1);
                return (
                  <div key={item.key} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[#475569] dark:text-slate-300 truncate">{item.key}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums shrink-0">
                      <span className="font-semibold text-[#202936] dark:text-slate-100">
                        {val.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-[#788392] dark:text-slate-400 w-11 text-right">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2.5 mt-2.5 border-t border-[#E8ECF2] dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[#788392] dark:text-slate-400">Total Logs ({period})</span>
                <span className="font-bold text-[#202936] dark:text-white tabular-nums">
                  {attendancePeriod.totalRecords.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </DashboardCard>
      </div>

      {/* ROW 2: Campus Notice Board | Upcoming Events | Campus Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Campus Notice Board */}
        <DashboardCard
          title="Campus Notice Board"
          subtitle="Latest official announcements"
          action={
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="text-xs font-semibold text-[#239F91] hover:underline whitespace-nowrap"
            >
              View All
            </button>
          }
        >
          <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800 -my-2">
            {announcements.slice(0, 3).map((item) => (
              <div key={item.id} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-start gap-3">
                  <Avatar name={item.authorName} avatarKey={item.authorAvatarKey} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-semibold text-[#202936] dark:text-slate-100 leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#788392] dark:text-slate-400">
                      <span className="font-medium text-[#4779E8] dark:text-sky-400">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.publishedDate}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DashboardCard>

        {/* Card 2: Upcoming Events */}
        <DashboardCard
          title="Upcoming Events"
          subtitle="Scheduled campus programs"
          action={
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="text-xs font-semibold text-[#239F91] hover:underline whitespace-nowrap"
            >
              All Events
            </button>
          }
        >
          <div className="space-y-3">
            {events.slice(0, 4).map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between gap-3 py-1.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-1 h-9 rounded-full shrink-0 ${
                      EVENT_ACCENT_BAR[evt.accentColor] || 'bg-[#239F91]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                      {evt.title}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[#788392] dark:text-slate-400 mt-0.5 truncate">
                      <span className="tabular-nums">{evt.date} · {evt.time}</span>
                      <span aria-hidden="true">/</span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {evt.venue}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400 truncate">
                      By {evt.organizer}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/events')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[11px] font-semibold text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </DashboardCard>

        {/* Card 3: Campus Calendar */}
        <DashboardCard title="Campus Calendar" subtitle="Academic & event schedule">
          <CalendarWidget events={events} onSelectEvent={() => navigate('/events')} />
        </DashboardCard>
      </div>

      {/* ROW 3: Student Academic Overview Table | Recent Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <DashboardCard
          title="Student Academic Overview"
          subtitle="Live student attendance, CGPA, and standing"
          className="xl:col-span-8"
          noPadding
          action={
            <button
              type="button"
              onClick={() => navigate('/students')}
              className="text-xs font-semibold text-[#239F91] hover:underline whitespace-nowrap"
            >
              Manage Students
            </button>
          }
        >
          <DataTable
            data={students}
            columns={studentColumns}
            keyExtractor={(row) => row.id}
            searchPlaceholder="Filter by name, admission no., or class..."
            searchableText={(row) => `${row.admissionNumber} ${row.name} ${row.className} ${row.status}`}
            pageSize={6}
            onRowClick={() => navigate('/students')}
          />
        </DashboardCard>

        <DashboardCard
          title="Recent Activities"
          subtitle="Latest campus actions & logs"
          className="xl:col-span-4"
        >
          <ol className="relative space-y-4">
            {activities.slice(0, 6).map((act) => {
              const Icon =
                act.type === 'attendance'
                  ? ClipboardCheck
                  : act.type === 'assignment'
                    ? FileCheck2
                    : act.type === 'registration'
                      ? UserPlus
                      : CalendarClock;

              const iconTone =
                act.type === 'attendance'
                  ? 'bg-[#DDF8E9] text-[#239F91] dark:bg-emerald-950/60 dark:text-emerald-300'
                  : act.type === 'assignment'
                    ? 'bg-[#F0E5FA] text-[#8054D9] dark:bg-purple-950/60 dark:text-purple-300'
                    : 'bg-[#DCEFF5] text-[#4779E8] dark:bg-sky-950/60 dark:text-sky-300';

              return (
                <li key={act.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconTone}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                        {act.title}
                      </p>
                      <span className="text-[11px] text-[#788392] dark:text-slate-400 shrink-0 tabular-nums">
                        {act.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-0.5 leading-relaxed">
                      {act.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </DashboardCard>
      </div>
    </div>
  );
}
