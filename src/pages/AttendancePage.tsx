import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { AttendanceRecord, AttendanceStatus } from '../types/campus';

const STATUS_OPTIONS: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Half Day'];

export function AttendancePage() {
  const { user } = useAuth();
  const { students, classes, subjects, attendance, markAttendanceBatch } = useCampus();
  const { showToast } = useToast();

  const isStaff = user?.role === 'admin' || user?.role === 'faculty';

  const availableClasses = useMemo(() => {
    if (user?.role === 'faculty' && user.assignedClassIds) {
      return classes.filter((c) => user.assignedClassIds?.includes(c.id));
    }
    return classes;
  }, [classes, user]);

  const [selectedClassId, setSelectedClassId] = useState(availableClasses[0]?.id || 'cls-cs-a');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || 'sub-cs301');
  const [selectedDate, setSelectedDate] = useState('2026-12-07');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus>>({});

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === selectedClassId),
    [students, selectedClassId]
  );

  useEffect(() => {
    const map: Record<string, AttendanceStatus> = {};
    classStudents.forEach((stu) => {
      const existing = attendance.find(
        (r) =>
          r.date === selectedDate &&
          r.classId === selectedClassId &&
          r.subjectId === selectedSubjectId &&
          r.studentId === stu.id
      );
      map[stu.id] = existing?.status || 'Present';
    });
    setDraftStatuses(map);
  }, [classStudents, attendance, selectedDate, selectedClassId, selectedSubjectId]);

  const handleSaveRegister = () => {
    const cls = classes.find((c) => c.id === selectedClassId);
    const subj = subjects.find((s) => s.id === selectedSubjectId);
    if (!cls || !subj) return;

    markAttendanceBatch(
      selectedDate,
      cls.id,
      cls.name,
      subj.id,
      subj.name,
      user?.name || 'Faculty',
      classStudents.map((stu) => ({
        studentId: stu.id,
        studentName: stu.name,
        admissionNumber: stu.admissionNumber,
        status: draftStatuses[stu.id] || 'Present',
      }))
    );

    showToast(
      'Attendance Saved',
      `Recorded ${classStudents.length} attendance entries for ${cls.name} (${selectedDate}).`
    );
  };

  // Student personal view
  if (!isStaff) {
    const myStudent =
      students.find((s) => s.email === user?.email || s.admissionNumber === user?.admissionNumber) ||
      students[0];
    const myLogs = attendance.filter(
      (r) => r.studentId === myStudent.id || r.admissionNumber === myStudent.admissionNumber
    );

    const logColumns: ColumnDef<AttendanceRecord>[] = [
      {
        key: 'date',
        header: 'Date',
        sortable: true,
        sortValue: (r) => r.date,
        render: (r) => <span className="font-mono tabular-nums">{r.date}</span>,
      },
      {
        key: 'subjectName',
        header: 'Subject',
        render: (r) => <span className="font-medium">{r.subjectName}</span>,
      },
      {
        key: 'markedBy',
        header: 'Faculty',
        render: (r) => <span>{r.markedBy}</span>,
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
          title="My Attendance"
          breadcrumb="Academics / Attendance"
          description="View your verified cumulative attendance rate and subject-wise session logs."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Overall Attendance"
            value={`${myStudent.attendancePercentage.toFixed(1)}%`}
            icon={ClipboardCheck}
            variant="green"
            subtitle="Minimum required: 75%"
          />
          <StatCard
            title="Class"
            value={myStudent.className}
            icon={ClipboardCheck}
            variant="blue"
            subtitle={myStudent.departmentName}
          />
          <StatCard
            title="Compliance Standing"
            value={myStudent.attendancePercentage >= 75 ? 'Eligible' : 'Below 75%'}
            icon={ClipboardCheck}
            variant={myStudent.attendancePercentage >= 75 ? 'purple' : 'rose'}
            subtitle="Winter 2026 Exam Policy"
          />
        </div>
        <DashboardCard title="Recent Attendance Logs" noPadding>
          <DataTable data={myLogs} columns={logColumns} keyExtractor={(r) => r.id} pageSize={8} />
        </DashboardCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        breadcrumb="Academics / Attendance"
        description="Mark daily class attendance and audit historical session logs."
        actions={
          <button
            type="button"
            onClick={handleSaveRegister}
            disabled={classStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4" />
            <span>Save Attendance Register</span>
          </button>
        }
      />

      <DashboardCard
        title="Daily Attendance Register"
        subtitle="Select class, subject, and session date to record attendance"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-xs font-medium text-[#788392] dark:text-slate-400 mb-1">
              Class & Division
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-[#EEF2F8]/60 dark:bg-slate-800"
            >
              {availableClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.departmentName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#788392] dark:text-slate-400 mb-1">
              Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-[#EEF2F8]/60 dark:bg-slate-800"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} · {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#788392] dark:text-slate-400 mb-1">
              Session Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-[#EEF2F8]/60 dark:bg-slate-800"
            />
          </div>
        </div>

        {classStudents.length === 0 ? (
          <p className="text-xs text-[#788392] py-6 text-center">
            No sample students enrolled in this division yet.
          </p>
        ) : (
          <div className="divide-y divide-[#E8ECF2] dark:divide-slate-800 border border-[#E8ECF2] dark:border-slate-800 rounded-xl overflow-hidden">
            {classStudents.map((stu) => {
              const current = draftStatuses[stu.id] || 'Present';
              return (
                <div
                  key={stu.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={stu.name} avatarKey={stu.avatarKey} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 truncate">
                        {stu.name}
                      </p>
                      <p className="text-[11px] font-mono text-[#788392] dark:text-slate-400">
                        {stu.admissionNumber} · Avg {stu.attendancePercentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = current === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setDraftStatuses((prev) => ({ ...prev, [stu.id]: opt }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            active
                              ? opt === 'Present'
                                ? 'bg-[#239F91] text-white'
                                : opt === 'Absent'
                                  ? 'bg-[#D93848] text-white'
                                  : opt === 'Late'
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-[#4779E8] text-white'
                              : 'bg-[#EEF2F8] dark:bg-slate-800 text-[#475569] dark:text-slate-300 hover:bg-[#DCEFF5] dark:hover:bg-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DashboardCard>
    </div>
  );
}
