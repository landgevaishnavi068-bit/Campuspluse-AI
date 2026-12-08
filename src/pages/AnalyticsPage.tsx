import { useMemo } from 'react';
import { Download, GraduationCap, TrendingUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ENROLLMENT_TREND_SERIES } from '../data/campusSeed';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { ChartCard } from '../components/ui/ChartCard';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';

export function AnalyticsPage() {
  const { departments, students } = useCampus();
  const { showToast } = useToast();

  const deptChartData = useMemo(
    () =>
      departments.map((d) => ({
        dept: d.code,
        students: d.studentCount,
        faculty: d.facultyCount,
      })),
    [departments]
  );

  const avgAttendance = (
    students.reduce((acc, s) => acc + s.attendancePercentage, 0) / Math.max(1, students.length)
  ).toFixed(1);

  const avgCgpa = (
    students.reduce((acc, s) => acc + s.cgpa, 0) / Math.max(1, students.length)
  ).toFixed(2);

  const atRiskCount = students.filter((s) => s.attendancePercentage < 75).length;

  const handleExportCsv = () => {
    const headers = ['AdmissionNumber', 'Name', 'Department', 'Class', 'AttendancePct', 'CGPA', 'Status'];
    const rows = students.map((s) =>
      [s.admissionNumber, s.name, s.departmentName, s.className, s.attendancePercentage, s.cgpa, s.status].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campuspulse-academic-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Report Exported', 'Downloaded campuspulse-academic-report.csv');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics & Reports"
        breadcrumb="Intelligence / Analytics & Reports"
        description="Institutional KPIs, enrollment trajectories, attendance compliance, and exportable academic summaries."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Mean Roster Attendance"
          value={`${avgAttendance}%`}
          icon={Users}
          variant="green"
          subtitle="Across tracked cohorts"
        />
        <StatCard
          title="Mean Institutional CGPA"
          value={avgCgpa}
          icon={GraduationCap}
          variant="blue"
          subtitle="4.00 grading scale"
        />
        <StatCard
          title="Below 75% Threshold"
          value={atRiskCount}
          icon={TrendingUp}
          variant="rose"
          subtitle="Flagged for advisor review"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard
          title="Enrollment & Attendance Trend"
          subtitle="6-month campus enrollment vs monthly attendance rate (%)"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ENROLLMENT_TREND_SERIES} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[70, 100]} tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E8ECF2', fontSize: '12px' }} />
                <Line yAxisId="left" type="monotone" dataKey="students" name="Students" stroke="#4779E8" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="attendance" name="Attendance %" stroke="#239F91" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Department Capacity Comparison"
          subtitle="Active student distribution by academic department"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8ECF2" vertical={false} />
                <XAxis dataKey="dept" tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#788392' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E8ECF2', fontSize: '12px' }} />
                <Bar dataKey="students" name="Students" fill="#8054D9" radius={[6, 6, 0, 0]} barSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
