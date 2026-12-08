import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { FacultyRecord } from '../types/campus';

const facultySchema = z.object({
  employeeId: z.string().min(3, 'Employee ID is required'),
  name: z.string().min(2, 'Faculty name is required'),
  email: z.string().email('Valid email required'),
  designation: z.string().min(2, 'Designation is required'),
  departmentId: z.string().min(1, 'Department is required'),
  officeRoom: z.string().min(2, 'Office room required'),
});

type FacultyFormValues = z.infer<typeof facultySchema>;

export function FacultyPage() {
  const { user } = useAuth();
  const { faculty, departments, addFaculty } = useCampus();
  const { showToast } = useToast();
  const [deptFilter, setDeptFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const filtered = useMemo(() => {
    return faculty.filter((f) => deptFilter === 'all' || f.departmentId === deptFilter);
  }, [faculty, deptFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FacultyFormValues>({
    resolver: zodResolver(facultySchema) as any,
    defaultValues: {
      employeeId: `FAC-${Math.floor(140 + Math.random() * 50)}`,
      designation: 'Assistant Professor',
      departmentId: departments[0]?.id || 'dept-cs',
      officeRoom: 'Turing 210',
    },
  });

  const onSubmit = (values: FacultyFormValues) => {
    const dept = departments.find((d) => d.id === values.departmentId);
    addFaculty({
      employeeId: values.employeeId,
      name: values.name,
      email: values.email,
      designation: values.designation,
      departmentId: values.departmentId,
      departmentName: dept?.name || 'Computer Science & Engineering',
      assignedClassIds: [],
      assignedSubjectIds: [],
      officeRoom: values.officeRoom,
      joinedDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
    });
    showToast('Faculty Added', `${values.name} onboarded to ${dept?.name}.`);
    reset();
    setAddOpen(false);
  };

  const columns: ColumnDef<FacultyRecord>[] = [
    {
      key: 'employeeId',
      header: 'Faculty ID',
      sortable: true,
      sortValue: (r) => r.employeeId,
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.employeeId}</span>,
    },
    {
      key: 'name',
      header: 'Faculty Member',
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
      key: 'designation',
      header: 'Designation & Dept',
      sortable: true,
      sortValue: (r) => r.designation,
      render: (r) => (
        <div>
          <p className="font-medium">{r.designation}</p>
          <p className="text-[11px] text-[#788392] dark:text-slate-400">{r.departmentName}</p>
        </div>
      ),
    },
    {
      key: 'officeRoom',
      header: 'Office',
      render: (r) => <span>{r.officeRoom}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge label={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Directory"
        breadcrumb="Academics / Faculty"
        description="Browse academic faculty, department leadership, office hours, and course assignments."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Faculty</span>
            </button>
          )
        }
      />

      <DashboardCard noPadding>
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search faculty name, ID, office..."
          searchableText={(r) => `${r.employeeId} ${r.name} ${r.departmentName} ${r.officeRoom}`}
          toolbarExtra={
            <select
              aria-label="Filter faculty by department"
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
          }
        />
      </DashboardCard>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Onboard Faculty Member">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Employee ID</label>
              <input
                {...register('employeeId')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.employeeId && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.employeeId.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                {...register('name')}
                placeholder="Dr. Samuel Reyes"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.name && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.name.message}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                {...register('email')}
                placeholder="s.reyes@campuspulse.edu"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.email && (
                <p className="text-[11px] text-[#D93848] mt-1">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Designation</label>
              <input
                {...register('designation')}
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
              <label className="block text-xs font-medium mb-1">Office Room</label>
              <input
                {...register('officeRoom')}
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
              Save Faculty
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
