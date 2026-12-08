import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useCampus } from '../../context/CampusContext';
import { Avatar } from '../../components/ui/Avatar';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function FacultyDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { classes, subjects, students, timetable, assignments, announcements } = useCampus();

  const assignedClassIds = user?.assignedClassIds || ['cls-cs-a', 'cls-cs-b'];
  const assignedSubjectIds = user?.assignedSubjectIds || ['sub-cs301', 'sub-cs402'];

  const myClasses = useMemo(
    () => classes.filter((c) => assignedClassIds.includes(c.id)),
    [classes, assignedClassIds]
  );

  const mySubjects = useMemo(
    () => subjects.filter((s) => assignedSubjectIds.includes(s.id)),
    [subjects, assignedSubjectIds]
  );

  const supervisedStudents = useMemo(
    () => students.filter((s) => assignedClassIds.includes(s.classId)),
    [students, assignedClassIds]
  );

  const myTimetable = useMemo(
    () => timetable.filter((t) => assignedSubjectIds.includes(t.subjectId)),
    [timetable, assignedSubjectIds]
  );

  const myAssignments = useMemo(
    () => assignments.filter((a) => assignedClassIds.includes(a.classId)),
    [assignments, assignedClassIds]
  );

  const classPerformanceChart = useMemo(
    () =>
      mySubjects.map((sub) => ({
        subject: sub.code,
        average: sub.averageScore,
      })),
    [mySubjects]
  );

  if (!user) return null;

  const totalSupervisedCount = myClasses.reduce((sum, c) => sum + c.studentCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.name}`}
        description="Manage your assigned classes, daily teaching schedule, attendance registers, and student assessments."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/attendance')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Mark Attendance</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/pulse-ai')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#8054D9] hover:bg-[#6E42C7] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pulse Teaching AI</span>
            </button>
          </div>
        }
      />

      {/* Row 1: Faculty Profile + 4 Pastel KPI Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <Avatar name={user.name} avatarKey={user.avatarKey} size="xl" />
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-[#202936] dark:text-white truncate">{user.name}</p>
            <p className="text-xs font-medium text-[#4779E8] dark:text-sky-400 truncate">
              {user.designation}
            </p>
            <p className="text-xs text-[#788392] dark:text-slate-400 mt-1 truncate">
              {user.departmentName}
            </p>
            <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1">
              Classes: {myClasses.map((c) => c.name).join(', ')}
            </p>
          </div>
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Assigned Classes"
            value={myClasses.length}
            icon={Layers}
            variant="blue"
            subtitle={myClasses.map((c) => c.name).join(' · ')}
            onClick={() => navigate('/classes')}
          />
          <StatCard
            title="Assigned Subjects"
            value={mySubjects.length}
            icon={BookOpen}
            variant="green"
            subtitle={mySubjects.map((s) => s.code).join(' · ')}
            onClick={() => navigate('/subjects')}
          />
          <StatCard
            title="Students Supervised"
            value={totalSupervisedCount}
            icon={Users}
            variant="purple"
            subtitle={`${supervisedStudents.filter((s) => s.attendancePercentage < 75).length} below 75% in roster`}
            onClick={() => navigate('/students')}
          />
          <StatCard
            title="Active Assignments"
            value={myAssignments.length}
            icon={CheckSquare}
            variant="rose"
            subtitle="Submission tracking"
            onClick={() => navigate('/assignments')}
          />
        </div>
      </div>

      {/* Row 2: Today's Teaching Timetable + Class Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DashboardCard
          title="Teaching Timetable"
          subtitle="Your scheduled lectures & lab sessions"
          className="lg:col-span-7"
          action={
            <button
              type="button"
              onClick={() => navigate('/timetable')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              Full Schedule
            </button>
          }
        >
          <div className="space-y-2.5">
            {myTimetable.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#EEF2F8]/60 dark:bg-slate-800/60 border border-[#E8ECF2] dark:border-slate-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#DCEFF5] dark:bg-sky-950/60 text-[#4779E8] dark:text-sky-300 flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                      {slot.subjectCode} · {slot.subjectName}
                    </p>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-0.5">
                      {slot.day} · {slot.startTime}–{slot.endTime} · Room {slot.room}
                    </p>
                  </div>
                </div>
                <StatusBadge label={slot.className} tone="info" />
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Class Performance Analytics"
          subtitle="Mean assessment scores across assigned subjects"
          className="lg:col-span-5"
        >
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classPerformanceChart} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E8ECF2', fontSize: '12px' }}
                />
                <Bar dataKey="average" fill="#239F91" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DashboardCard>
      </div>

      {/* Row 3: Assignment Submission Overview + Recent Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DashboardCard
          title="Assignment Submission Overview"
          subtitle="Track completion rates for your classes"
          className="lg:col-span-7"
          action={
            <button
              type="button"
              onClick={() => navigate('/assignments')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              Manage Assignments
            </button>
          }
        >
          <div className="space-y-3">
            {myAssignments.map((asg) => {
              const pct = Math.round((asg.submittedCount / Math.max(1, asg.totalStudents)) * 100);
              return (
                <div key={asg.id} className="p-3 rounded-xl border border-[#E8ECF2] dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                      {asg.title}
                    </p>
                    <StatusBadge label={asg.status} />
                  </div>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1">
                    {asg.className} · {asg.subjectName} · Due {asg.dueDate}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1 h-2 bg-[#EEF2F8] dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#4779E8] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#202936] dark:text-slate-200">
                      {asg.submittedCount}/{asg.totalStudents} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Recent Announcements"
          subtitle="Department & faculty bulletins"
          className="lg:col-span-5"
          action={
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              Post Notice
            </button>
          }
        >
          <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800 -my-2">
            {announcements
              .filter((a) => a.targetRoles.includes('faculty'))
              .slice(0, 4)
              .map((ann) => (
                <div key={ann.id} className="py-3 first:pt-1 last:pb-1">
                  <p className="text-xs font-semibold text-[#202936] dark:text-slate-100">
                    {ann.title}
                  </p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1 line-clamp-2">
                    {ann.summary}
                  </p>
                  <p className="text-[11px] text-[#4779E8] dark:text-sky-400 mt-1">
                    {ann.category} · {ann.publishedDate}
                  </p>
                </div>
              ))}
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
