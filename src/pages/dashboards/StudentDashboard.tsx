import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ACADEMIC_PROGRESS_SERIES } from '../../data/campusSeed';
import { useAuth } from '../../context/AuthContext';
import { useCampus } from '../../context/CampusContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../../components/ui/Avatar';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { students, timetable, assignments, announcements, events, submitAssignment } = useCampus();
  const { showToast } = useToast();

  const studentProfile = useMemo(() => {
    return (
      students.find((s) => s.email === user?.email || s.admissionNumber === user?.admissionNumber) ||
      students[0]
    );
  }, [students, user]);

  const myTimetable = useMemo(
    () => timetable.filter((t) => t.classId === studentProfile.classId),
    [timetable, studentProfile.classId]
  );

  const myAssignments = useMemo(
    () => assignments.filter((a) => a.classId === studentProfile.classId),
    [assignments, studentProfile.classId]
  );

  const pendingAssignments = myAssignments.filter((a) => !a.studentSubmitted && a.status !== 'Closed');

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${studentProfile.name}`}
        description={`Class ${studentProfile.className} · ${studentProfile.departmentName} · Track your attendance, deadlines, and academic progress.`}
        actions={
          <button
            type="button"
            onClick={() => navigate('/pulse-ai')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#8054D9] hover:bg-[#6E42C7] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pulse AI Study Summary</span>
          </button>
        }
      />

      {/* Row 1: Student Profile + 4 Personal KPIs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <Avatar name={studentProfile.name} avatarKey={studentProfile.avatarKey} size="xl" />
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-[#202936] dark:text-white truncate">
              {studentProfile.name}
            </p>
            <p className="text-xs font-mono text-[#4779E8] dark:text-sky-400">
              {studentProfile.admissionNumber}
            </p>
            <p className="text-xs text-[#788392] dark:text-slate-400 mt-1 truncate">
              {studentProfile.className} · Semester {studentProfile.semester}
            </p>
            <div className="mt-2">
              <StatusBadge label={studentProfile.status} />
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Attendance Rate"
            value={`${studentProfile.attendancePercentage.toFixed(1)}%`}
            icon={ClipboardCheck}
            variant="green"
            subtitle="Min required: 75%"
            onClick={() => navigate('/attendance')}
          />
          <StatCard
            title="Current CGPA"
            value={studentProfile.cgpa.toFixed(2)}
            icon={Award}
            variant="blue"
            trend="+0.06"
            subtitle="vs Sem 4"
            onClick={() => navigate('/records')}
          />
          <StatCard
            title="Pending Submissions"
            value={pendingAssignments.length}
            icon={CheckSquare}
            variant="rose"
            subtitle="Due this week"
            onClick={() => navigate('/assignments')}
          />
          <StatCard
            title="Credits Earned"
            value={`${studentProfile.creditsCompleted}/${studentProfile.totalCredits}`}
            icon={BookOpen}
            variant="purple"
            subtitle="Degree progress"
            onClick={() => navigate('/subjects')}
          />
        </div>
      </div>

      {/* Row 2: Academic Progress Chart + Today's Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <DashboardCard
          title="Academic Progress"
          subtitle="Your semester GPA vs class average"
          className="lg:col-span-7"
        >
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ACADEMIC_PROGRESS_SERIES} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gpaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#239F91" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#239F91" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="term" tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <YAxis domain={[2.5, 4.0]} tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E8ECF2', fontSize: '12px' }} />
                <Area type="monotone" dataKey="gpa" name="Your GPA" stroke="#239F91" strokeWidth={2.5} fill="url(#gpaGrad)" />
                <Area type="monotone" dataKey="classAvg" name="Class Avg" stroke="#4779E8" strokeWidth={2} fill="none" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </DashboardCard>

        <DashboardCard
          title="Weekly Timetable Preview"
          subtitle={`Class ${studentProfile.className} sessions`}
          className="lg:col-span-5"
          action={
            <button
              type="button"
              onClick={() => navigate('/timetable')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              View All
            </button>
          }
        >
          <div className="space-y-2.5">
            {myTimetable.slice(0, 4).map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#EEF2F8]/60 dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#DCEFF5] dark:bg-sky-950/60 text-[#4779E8] flex items-center justify-center shrink-0">
                    <CalendarClock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                      {slot.subjectName}
                    </p>
                    <p className="text-[11px] text-[#788392] dark:text-slate-400">
                      {slot.day} · {slot.startTime}–{slot.endTime} · {slot.room}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#239F91] shrink-0">{slot.type}</span>
              </div>
            ))}
          </div>
        </DashboardCard>
      </div>

      {/* Row 3: Upcoming Assignments | Announcements | Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DashboardCard
          title="Upcoming Assignments"
          subtitle="Your authorized coursework"
          action={
            <button
              type="button"
              onClick={() => navigate('/assignments')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              View All
            </button>
          }
        >
          <div className="space-y-3">
            {myAssignments.slice(0, 3).map((asg) => (
              <div key={asg.id} className="p-3 rounded-xl border border-[#E8ECF2] dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                    {asg.title}
                  </p>
                  <StatusBadge label={asg.studentSubmitted ? 'Submitted' : asg.status} />
                </div>
                <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1">
                  {asg.subjectName} · Due {asg.dueDate}
                </p>
                {!asg.studentSubmitted && asg.status !== 'Closed' && (
                  <button
                    type="button"
                    onClick={() => {
                      submitAssignment(asg.id);
                      showToast('Assignment Submitted', `${asg.title} marked as submitted.`);
                    }}
                    className="mt-2.5 px-3 py-1.5 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-[11px] font-semibold transition-colors"
                  >
                    Mark Submitted
                  </button>
                )}
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Latest Announcements"
          subtitle="Campus & academic updates"
          action={
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              View All
            </button>
          }
        >
          <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800 -my-2">
            {announcements
              .filter((a) => a.targetRoles.includes('student'))
              .slice(0, 3)
              .map((ann) => (
                <div key={ann.id} className="py-3 first:pt-1 last:pb-1">
                  <p className="text-xs font-semibold text-[#202936] dark:text-slate-100">
                    {ann.title}
                  </p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-1 line-clamp-2">
                    {ann.summary}
                  </p>
                  <p className="text-[11px] text-[#4779E8] mt-1">
                    {ann.category} · {ann.publishedDate}
                  </p>
                </div>
              ))}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Upcoming Events"
          subtitle="Workshops, career fairs & clubs"
          action={
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="text-xs font-semibold text-[#239F91] hover:underline"
            >
              Explore
            </button>
          }
        >
          <div className="space-y-3">
            {events.slice(0, 3).map((evt) => (
              <div key={evt.id} className="flex items-center justify-between gap-3 py-1">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                    {evt.title}
                  </p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-0.5 truncate">
                    {evt.date} · {evt.time} · {evt.venue}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/events')}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[11px] font-semibold text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800 shrink-0"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
