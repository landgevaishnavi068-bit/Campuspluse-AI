import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { StudentRecord } from '../types/campus';

const studentSchema = z.object({
  admissionNumber: z.string().min(4, 'Admission number is required'),
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid institutional email is required'),
  departmentId: z.string().min(1, 'Department is required'),
  classId: z.string().min(1, 'Class is required'),
  attendancePercentage: z.coerce.number().min(0).max(100),
  cgpa: z.coerce.number().min(0).max(4),
  guardianPhone: z.string().min(6, 'Guardian contact is required'),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export function StudentsPage() {
  const { user } = useAuth();
  const { students, departments, classes, addStudent, deleteStudent } = useCampus();
  const { showToast } = useToast();

  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);

  const isAdmin = user?.role === 'admin';

  const visibleStudents = useMemo(() => {
    let base = students;
    if (user?.role === 'faculty' && user.assignedClassIds) {
      base = base.filter((s) => user.assignedClassIds?.includes(s.classId));
    }
    return base.filter((s) => {
      if (deptFilter !== 'all' && s.departmentId !== deptFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      return true;
    });
  }, [students, user, deptFilter, statusFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema) as any,
    defaultValues: {
      admissionNumber: `CP-2026-${Math.floor(310 + Math.random() * 600)}`,
      departmentId: departments[0]?.id || 'dept-cs',
      classId: classes[0]?.id || 'cls-cs-a',
      attendancePercentage: 88,
      cgpa: 3.5,
      guardianPhone: '+1 (555) 412-8800',
    },
  });

  const onSubmit = (values: StudentFormValues) => {
    const dept = departments.find((d) => d.id === values.departmentId);
    const cls = classes.find((c) => c.id === values.classId);
    const status =
      values.attendancePercentage < 75 || values.cgpa < 2.8
        ? 'At Risk'
        : values.cgpa >= 3.75
          ? 'Excellent'
          : 'Good';

    addStudent({
      admissionNumber: values.admissionNumber,
      name: values.name,
      email: values.email,
      departmentId: values.departmentId,
      departmentName: dept?.name || 'Computer Science & Engineering',
      classId: values.classId,
      className: cls?.name || 'CS-3A',
      semester: cls?.semester || 5,
      attendancePercentage: values.attendancePercentage,
      cgpa: values.cgpa,
      status,
      guardianPhone: values.guardianPhone,
      enrolledDate: new Date().toISOString().slice(0, 10),
      creditsCompleted: 64,
      totalCredits: 120,
    });
    showToast('Student Enrolled', `${values.name} added to ${cls?.name || 'campus roster'}.`);
    reset();
    setAddOpen(false);
  };

  const columns: ColumnDef<StudentRecord>[] = [
    {
      key: 'admissionNumber',
      header: 'Admission No.',
      sortable: true,
      sortValue: (r) => r.admissionNumber,
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.admissionNumber}</span>,
    },
    {
      key: 'name',
      header: 'Student',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} avatarKey={r.avatarKey} size="xs" />
          <div>
            <p className="font-semibold text-[#202936] dark:text-slate-100">{r.name}</p>
            <p className="text-[11px] text-[#788392] dark:text-slate-400">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'className',
      header: 'Class & Dept',
      sortable: true,
      sortValue: (r) => r.className,
      render: (r) => (
        <div>
          <p className="font-medium">{r.className}</p>
          <p className="text-[11px] text-[#788392] dark:text-slate-400">{r.departmentName}</p>
        </div>
      ),
    },
    {
      key: 'attendancePercentage',
      header: 'Attendance',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.attendancePercentage,
      render: (r) => (
        <span
          className={`font-mono font-semibold tabular-nums ${
            r.attendancePercentage < 75 ? 'text-[#D93848]' : ''
          }`}
        >
          {r.attendancePercentage.toFixed(1)}%
        </span>
      ),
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
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge label={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedStudent(r);
            }}
            className="p-1.5 rounded-lg text-[#4779E8] hover:bg-[#DCEFF5]/60 dark:hover:bg-slate-800 transition-colors"
            aria-label={`View ${r.name}`}
          >
            <Eye className="w-4 h-4" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(r);
              }}
              className="p-1.5 rounded-lg text-[#D93848] hover:bg-[#FCE4E6]/60 dark:hover:bg-slate-800 transition-colors"
              aria-label={`Delete ${r.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        breadcrumb="Academics / Students"
        description={
          user?.role === 'faculty'
            ? 'Viewing students enrolled in your assigned classes.'
            : 'Manage student profiles, enrollment status, attendance compliance, and academic standing.'
        }
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Enroll Student</span>
            </button>
          )
        }
      />

      <DashboardCard noPadding>
        <DataTable
          data={visibleStudents}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search by name, admission no., email..."
          searchableText={(r) => `${r.admissionNumber} ${r.name} ${r.email} ${r.className}`}
          pageSize={8}
          toolbarExtra={
            <div className="flex items-center gap-2 flex-wrap">
              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#EEF2F8] dark:bg-slate-800 border border-[#E8ECF2] dark:border-slate-700 rounded-lg"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} · {d.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by academic status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#EEF2F8] dark:bg-slate-800 border border-[#E8ECF2] dark:border-slate-700 rounded-lg"
              >
                <option value="all">All Statuses</option>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="At Risk">At Risk</option>
                <option value="Probation">Probation</option>
              </select>
            </div>
          }
          onRowClick={(r) => setSelectedStudent(r)}
        />
      </DashboardCard>

      {/* Add Student Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Enroll New Student"
        description="Add a validated student record to CampusPulse Demo University."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Admission Number</label>
              <input
                {...register('admissionNumber')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.admissionNumber && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.admissionNumber.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                {...register('name')}
                placeholder="e.g. Elena Rostova"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.name && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Institutional Email</label>
              <input
                {...register('email')}
                placeholder="student@campuspulse.edu"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.email && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Guardian Phone</label>
              <input
                {...register('guardianPhone')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Department</label>
              <select
                {...register('departmentId')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Class & Division</label>
              <select
                {...register('classId')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.departmentName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Attendance (%)</label>
              <input
                type="number"
                step="0.1"
                {...register('attendancePercentage')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Current CGPA (0–4.0)</label>
              <input
                type="number"
                step="0.01"
                {...register('cgpa')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E8ECF2] dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white"
            >
              Save Student
            </button>
          </div>
        </form>
      </Modal>

      {/* View Student Detail Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Academic Profile"
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={selectedStudent.name} avatarKey={selectedStudent.avatarKey} size="lg" />
              <div>
                <h4 className="text-base font-bold text-[#202936] dark:text-white">
                  {selectedStudent.name}
                </h4>
                <p className="text-xs font-mono text-[#4779E8]">{selectedStudent.admissionNumber}</p>
                <p className="text-xs text-[#788392] dark:text-slate-400">{selectedStudent.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#EEF2F8]/70 dark:bg-slate-800/70 text-xs">
              <div>
                <span className="text-[#788392] block">Class</span>
                <span className="font-semibold">{selectedStudent.className} (Sem {selectedStudent.semester})</span>
              </div>
              <div>
                <span className="text-[#788392] block">Department</span>
                <span className="font-semibold">{selectedStudent.departmentName}</span>
              </div>
              <div>
                <span className="text-[#788392] block">Attendance</span>
                <span className="font-mono font-semibold tabular-nums">
                  {selectedStudent.attendancePercentage.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-[#788392] block">CGPA</span>
                <span className="font-mono font-semibold tabular-nums">
                  {selectedStudent.cgpa.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-[#788392] block">Credits Earned</span>
                <span className="font-mono font-semibold tabular-nums">
                  {selectedStudent.creditsCompleted}/{selectedStudent.totalCredits}
                </span>
              </div>
              <div>
                <span className="text-[#788392] block">Guardian Contact</span>
                <span className="font-semibold">{selectedStudent.guardianPhone}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudent(deleteTarget.id);
            showToast('Student Removed', `${deleteTarget.name} removed from roster.`, 'info');
          }
        }}
        title="Remove Student Record"
        message={`Are you sure you want to remove ${deleteTarget?.name}? This will update the active college roster.`}
        confirmLabel="Remove"
        danger
      />
    </div>
  );
}
