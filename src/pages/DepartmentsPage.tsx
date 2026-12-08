import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Plus, Users, BookOpen, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';

const deptSchema = z.object({
  code: z.string().min(2).max(6),
  name: z.string().min(3),
  headOfDepartment: z.string().min(2),
  building: z.string().min(2),
});

type DeptForm = z.infer<typeof deptSchema>;

export function DepartmentsPage() {
  const { user } = useAuth();
  const { departments, addDepartment } = useCampus();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DeptForm>({
    resolver: zodResolver(deptSchema) as any,
  });

  const onSubmit = (values: DeptForm) => {
    addDepartment({
      code: values.code.toUpperCase(),
      name: values.name,
      headOfDepartment: values.headOfDepartment,
      building: values.building,
      facultyCount: 12,
      studentCount: 180,
      activeCourses: 9,
    });
    showToast('Department Created', `${values.name} (${values.code.toUpperCase()}) added.`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        breadcrumb="Academics / Departments"
        description="Academic schools, department chairs, faculty allocation, and active course counts."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Department</span>
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {departments.map((dept) => (
          <DashboardCard key={dept.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#DCEFF5] dark:bg-sky-950/60 text-[#4779E8] dark:text-sky-300 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-mono font-semibold text-[#239F91]">
                    {dept.code}
                  </span>
                  <h3 className="text-sm font-bold text-[#202936] dark:text-white leading-snug">
                    {dept.name}
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#788392] dark:text-slate-400">Head of Department</span>
                <span className="font-semibold">{dept.headOfDepartment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#788392] dark:text-slate-400">Building</span>
                <span className="font-medium">{dept.building}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg bg-[#EEF2F8]/70 dark:bg-slate-800/70">
                <GraduationCap className="w-3.5 h-3.5 mx-auto text-[#4779E8] mb-1" />
                <p className="text-sm font-bold tabular-nums">{dept.studentCount}</p>
                <p className="text-[10px] text-[#788392]">Students</p>
              </div>
              <div className="p-2 rounded-lg bg-[#EEF2F8]/70 dark:bg-slate-800/70">
                <Users className="w-3.5 h-3.5 mx-auto text-[#239F91] mb-1" />
                <p className="text-sm font-bold tabular-nums">{dept.facultyCount}</p>
                <p className="text-[10px] text-[#788392]">Faculty</p>
              </div>
              <div className="p-2 rounded-lg bg-[#EEF2F8]/70 dark:bg-slate-800/70">
                <BookOpen className="w-3.5 h-3.5 mx-auto text-[#8054D9] mb-1" />
                <p className="text-sm font-bold tabular-nums">{dept.activeCourses}</p>
                <p className="text-[10px] text-[#788392]">Courses</p>
              </div>
            </div>
          </DashboardCard>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Academic Department">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Dept Code</label>
              <input
                {...register('code')}
                placeholder="BIOE"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.code && <p className="text-[11px] text-[#D93848] mt-1">{errors.code.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Department Name</label>
              <input
                {...register('name')}
                placeholder="Biomedical Engineering"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              {errors.name && <p className="text-[11px] text-[#D93848] mt-1">{errors.name.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Head of Department</label>
              <input
                {...register('headOfDepartment')}
                placeholder="Dr. Elena Vance"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Campus Building</label>
              <input
                {...register('building')}
                placeholder="Curie Science Wing"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">
              Create Department
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
