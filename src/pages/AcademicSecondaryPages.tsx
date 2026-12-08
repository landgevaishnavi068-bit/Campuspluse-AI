import { Award, Briefcase, Calendar, Check, MapPin, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { Examination, StudentRecord } from '../types/campus';

export function ExaminationsPage() {
  const { user } = useAuth();
  const { examinations } = useCampus();

  const visible =
    user?.role === 'student' && user.classId
      ? examinations.filter((e) => e.classId === user.classId)
      : examinations;

  const columns: ColumnDef<Examination>[] = [
    {
      key: 'subjectCode',
      header: 'Code',
      render: (r) => <span className="font-mono font-semibold text-[#4779E8]">{r.subjectCode}</span>,
    },
    {
      key: 'title',
      header: 'Examination',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.title}</p>
          <p className="text-[11px] text-[#788392] dark:text-slate-400">{r.subjectName}</p>
        </div>
      ),
    },
    {
      key: 'className',
      header: 'Class',
      render: (r) => <span className="font-medium">{r.className}</span>,
    },
    {
      key: 'date',
      header: 'Date & Time',
      sortable: true,
      sortValue: (r) => r.date,
      render: (r) => (
        <span className="font-mono tabular-nums">
          {r.date} · {r.time}
        </span>
      ),
    },
    {
      key: 'room',
      header: 'Venue',
      render: (r) => <span>{r.room}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge label={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations"
        breadcrumb="Academics / Examinations"
        description="Upcoming midterm, practical viva, and end-semester examination schedules."
      />
      <DashboardCard noPadding>
        <DataTable
          data={visible}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search exam title, subject code, room..."
          searchableText={(r) => `${r.subjectCode} ${r.title} ${r.subjectName} ${r.room}`}
        />
      </DashboardCard>
    </div>
  );
}

export function AcademicRecordsPage() {
  const { user } = useAuth();
  const { students, subjects } = useCampus();

  if (user?.role === 'student') {
    const me =
      students.find((s) => s.email === user.email || s.admissionNumber === user.admissionNumber) ||
      students[0];
    const mySubjects = subjects.filter((s) => s.classId === me.classId);

    return (
      <div className="space-y-6">
        <PageHeader
          title="Academic Records & Transcript"
          breadcrumb="Academics / Academic Records"
          description="Your verified cumulative GPA, earned credits, and current semester coursework."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Cumulative GPA" value={me.cgpa.toFixed(2)} icon={Award} variant="blue" subtitle="Scale: 4.00" />
          <StatCard
            title="Credits Completed"
            value={`${me.creditsCompleted}/${me.totalCredits}`}
            icon={Award}
            variant="green"
            subtitle={`Semester ${me.semester}`}
          />
          <StatCard title="Academic Standing" value={me.status} icon={Award} variant="purple" subtitle={me.className} />
        </div>
        <DashboardCard title="Enrolled Coursework" subtitle={`Class ${me.className}`}>
          <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800">
            {mySubjects.map((sub) => (
              <div key={sub.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#202936] dark:text-slate-100">
                    {sub.code} · {sub.name}
                  </p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400">
                    Instructor: {sub.facultyName}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="font-semibold">{sub.credits} Credits</p>
                  <p className="text-[11px] text-[#239F91]">Class Avg: {sub.averageScore}%</p>
                </div>
              </div>
            ))}
          </div>
        </DashboardCard>
      </div>
    );
  }

  const columns: ColumnDef<StudentRecord>[] = [
    {
      key: 'admissionNumber',
      header: 'Admission No.',
      render: (r) => <span className="font-mono">{r.admissionNumber}</span>,
    },
    {
      key: 'name',
      header: 'Student',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => <span className="font-semibold">{r.name}</span>,
    },
    {
      key: 'className',
      header: 'Class',
      render: (r) => <span>{r.className}</span>,
    },
    {
      key: 'credits',
      header: 'Credits',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.creditsCompleted}/{r.totalCredits}</span>,
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.cgpa,
      render: (r) => <span className="font-mono font-semibold tabular-nums">{r.cgpa.toFixed(2)}</span>,
    },
    {
      key: 'status',
      header: 'Standing',
      render: (r) => <StatusBadge label={r.status} />,
    },
  ];

  const scoped =
    user?.role === 'faculty' && user.assignedClassIds
      ? students.filter((s) => user.assignedClassIds?.includes(s.classId))
      : students;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Records"
        breadcrumb="Academics / Academic Records"
        description="Institutional grade transcripts, earned credit progress, and academic standing."
      />
      <DashboardCard noPadding>
        <DataTable
          data={scoped}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search student transcript..."
          searchableText={(r) => `${r.admissionNumber} ${r.name} ${r.className}`}
        />
      </DashboardCard>
    </div>
  );
}

export function ClubsPage() {
  const { clubs, toggleClubJoin } = useCampus();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clubs & Student Activities"
        breadcrumb="Campus Connect / Clubs & Activities"
        description="Student-led technical chapters, engineering labs, and campus societies."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {clubs.map((club) => (
          <DashboardCard key={club.id}>
            <span className="text-[11px] font-semibold text-[#4779E8]">{club.category}</span>
            <h3 className="text-base font-bold text-[#202936] dark:text-white mt-1">{club.name}</h3>
            <p className="text-xs text-[#788392] dark:text-slate-400 mt-2 leading-relaxed">
              {club.description}
            </p>
            <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 space-y-1.5 text-xs text-[#475569] dark:text-slate-300">
              <div className="flex justify-between">
                <span>Student Lead</span>
                <span className="font-semibold">{club.leadName}</span>
              </div>
              <div className="flex justify-between">
                <span>Schedule</span>
                <span>{club.meetingSchedule}</span>
              </div>
              <div className="flex justify-between">
                <span>Members</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#239F91]" /> {club.membersCount}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleClubJoin(club.id);
                showToast(club.joined ? 'Left Club' : 'Joined Club', club.name);
              }}
              className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold transition-colors ${
                club.joined
                  ? 'bg-[#DDF8E9] text-[#176842] dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-[#239F91] hover:bg-[#1C8579] text-white'
              }`}
            >
              {club.joined ? 'Member (Click to Leave)' : 'Join Club'}
            </button>
          </DashboardCard>
        ))}
      </div>
    </div>
  );
}

export function OpportunitiesPage() {
  const { opportunities, toggleOpportunityApply } = useCampus();
  const { showToast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career & Research Opportunities"
        breadcrumb="Campus Connect / Opportunities"
        description="Verified internships, undergraduate research fellowships, and national hackathons."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {opportunities.map((opp) => (
          <DashboardCard key={opp.id}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#8054D9]">{opp.type}</span>
              <span className="font-mono text-xs font-semibold text-[#239F91]">{opp.stipendOrPrize}</span>
            </div>
            <h3 className="text-base font-bold text-[#202936] dark:text-white mt-1.5">{opp.title}</h3>
            <p className="text-xs font-medium text-[#4779E8] mt-0.5 flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5" /> {opp.organization}
            </p>
            <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 space-y-1.5 text-xs text-[#788392] dark:text-slate-400">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {opp.location}
              </p>
              <p className="flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5" /> Deadline: {opp.deadline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleOpportunityApply(opp.id);
                showToast(
                  opp.applied ? 'Application Withdrawn' : 'Application Submitted',
                  `${opp.title} at ${opp.organization}`
                );
              }}
              className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                opp.applied
                  ? 'bg-[#DDF8E9] text-[#176842] dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-[#4779E8] hover:bg-[#3867D6] text-white'
              }`}
            >
              {opp.applied && <Check className="w-3.5 h-3.5" />}
              <span>{opp.applied ? 'Applied' : 'Apply Now'}</span>
            </button>
          </DashboardCard>
        ))}
      </div>
    </div>
  );
}
