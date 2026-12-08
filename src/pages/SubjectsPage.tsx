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
import type { Subject } from '../types/campus';

const subjectSchema = z.object({
  code: z.string().min(3),
  name: z.string().min(3),
  departmentId: z.string().min(1),
  classId: z.string().min(1),
  facultyId: z.string().min(1),
  credits: z.coerce.number().min(1).max(6),
});

type SubjectForm = z.infer<typeof subjectSchema>;

export function SubjectsPage() {
  const { user } = useAuth();
  const { subjects, departments, classes, faculty, addSubject } = useCampus();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const { register, handleSubmit, reset } = useForm<SubjectForm>({
    resolver: zodResolver(subjectSchema) as any,
    defaultValues: {
      departmentId: departments[0]?.id || 'dept-cs',
      classId: classes[0]?.id || 'cls-cs-a',
      facultyId: faculty[0]?.id || 'fac-01',
      credits: 4,
    },
  });

  const onSubmit = (values: SubjectForm) => {
    const dept = departments.find((d) => d.id === values.departmentId);
    const cls = classes.find((c) => c.id === values.classId);
    const fac = faculty.find((f) => f.id === values.facultyId);
    addSubject({
      code: values.code.toUpperCase(),
      name: values.name,
      departmentId: values.departmentId,
      departmentName: dept?.name || 'Computer Science & Engineering',
      classId: values.classId,
      className: cls?.name || 'CS-3A',
      facultyId: values.facultyId,
      facultyName: fac?.name || 'Dr. Maya Lin',
      credits: values.credits,
      weeklyHours: values.credits,
      averageScore: 82,
    });
    showToast('Subject Added', `${values.code.toUpperCase()} · ${values.name} added to curriculum.`);
    reset();
    setOpen(false);
  };

  const columns: ColumnDef<Subject>[] = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      sortValue: (r) => r.code,
      render: (r) => <span className="font-mono font-semibold text-[#4779E8]">{r.code}</span>,
    },
    {
      key: 'name',
      header: 'Subject Title',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <div>
          <p className="font-semibold text-[#202936] dark:text-slate-100">{r.name}</p>
          <p className="text-[11px] text-[#788392] dark:text-slate-400">{r.departmentName}</p>
        </div>
      ),
    },
    {
      key: 'className',
      header: 'Class',
      render: (r) => <span className="font-medium">{r.className}</span>,
    },
    {
      key: 'facultyName',
      header: 'Instructor',
      render: (r) => <span>{r.facultyName}</span>,
    },
    {
      key: 'credits',
      header: 'Credits',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.credits}</span>,
    },
    {
      key: 'averageScore',
      header: 'Class Avg',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.averageScore,
      render: (r) => <span className="font-mono font-semibold tabular-nums">{r.averageScore}%</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subjects & Curriculum"
        breadcrumb="Academics / Subjects"
        description="Course catalog, credit weighting, assigned instructors, and class assessment averages."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          )
        }
      />

      <DashboardCard noPadding>
        <DataTable
          data={subjects}
          columns={columns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search subject code, name, instructor..."
          searchableText={(r) => `${r.code} ${r.name} ${r.facultyName} ${r.className}`}
        />
      </DashboardCard>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Curriculum Subject">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Course Code</label>
              <input {...register('code')} placeholder="CS415" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Subject Name</label>
              <input {...register('name')} placeholder="Natural Language Processing" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Department</label>
              <select {...register('departmentId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Class</label>
              <select {...register('classId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Credits</label>
              <input type="number" {...register('credits')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Assigned Faculty</label>
            <select {...register('facultyId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
              {faculty.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.departmentName})</option>)}
            </select>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Save Subject</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
