import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { DataTable, type ColumnDef } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import type { ClassDivision } from '../types/campus';

const classSchema = z.object({
  name: z.string().min(2),
  departmentId: z.string().min(1),
  semester: z.coerce.number().min(1).max(8),
  division: z.string().min(1).max(2),
  advisorName: z.string().min(2),
  roomNumber: z.string().min(2),
});

type ClassForm = z.infer<typeof classSchema>;

export function ClassesPage() {
  const { user } = useAuth();
  const { classes, departments, addClass } = useCampus();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const { register, handleSubmit, reset } = useForm<ClassForm>({
    resolver: zodResolver(classSchema) as any,
    defaultValues: { semester: 3, division: 'A', departmentId: departments[0]?.id || 'dept-cs' },
  });

  const onSubmit = (values: ClassForm) => {
    const dept = departments.find((d) => d.id === values.departmentId);
    addClass({
      name: values.name,
      departmentId: values.departmentId,
      departmentName: dept?.name || 'Computer Science & Engineering',
      semester: values.semester,
      division: values.division.toUpperCase(),
      advisorName: values.advisorName,
      studentCount: 55,
      roomNumber: values.roomNumber,
    });
    showToast('Class Added', `${values.name} created successfully.`);
    reset();
    setOpen(false);
  };

  const columns: ColumnDef<ClassDivision>[] = [
    {
      key: 'name',
      header: 'Class Code',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => <span className="font-mono font-semibold text-[#239F91]">{r.name}</span>,
    },
    {
      key: 'departmentName',
      header: 'Department',
      sortable: true,
      sortValue: (r) => r.departmentName,
      render: (r) => <span className="font-medium">{r.departmentName}</span>,
    },
    {
      key: 'semester',
      header: 'Semester / Div',
      render: (r) => <span className="tabular-nums">Sem {r.semester} · Div {r.division}</span>,
    },
    {
      key: 'advisorName',
      header: 'Class Advisor',
      render: (r) => <span>{r.advisorName}</span>,
    },
    {
      key: 'roomNumber',
      header: 'Room',
      render: (r) => <span className="font-mono">{r.roomNumber}</span>,
    },
    {
      key: 'studentCount',
      header: 'Students',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.studentCount,
      render: (r) => <span className="font-mono font-semibold tabular-nums">{r.studentCount}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes & Divisions"
        breadcrumb="Academics / Classes & Divisions"
        description="Manage student cohorts, class advisors, room allocations, and division capacity."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Class</span>
            </button>
          )
        }
      />

      <DashboardCard noPadding>
        <DataTable
          data={classes}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search class code, advisor, room..."
          searchableText={(r) => `${r.name} ${r.departmentName} ${r.advisorName} ${r.roomNumber}`}
        />
      </DashboardCard>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Class Division">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Class Name</label>
              <input {...register('name')} placeholder="CS-4A" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Department</label>
              <select {...register('departmentId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Semester</label>
              <input type="number" {...register('semester')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Division</label>
              <input {...register('division')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Room No.</label>
              <input {...register('roomNumber')} placeholder="T-402" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Class Advisor</label>
            <input {...register('advisorName')} placeholder="Dr. Maya Lin" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Save Class</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
