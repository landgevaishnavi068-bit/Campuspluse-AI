import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';

const assignmentSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(8),
  subjectId: z.string().min(1),
  classId: z.string().min(1),
  dueDate: z.string().min(4),
  maxMarks: z.coerce.number().min(10).max(200),
});

type AssignmentForm = z.infer<typeof assignmentSchema>;

export function AssignmentsPage() {
  const { user } = useAuth();
  const { assignments, subjects, classes, addAssignment, submitAssignment } = useCampus();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('all');
  const [open, setOpen] = useState(false);

  const isStaff = user?.role === 'admin' || user?.role === 'faculty';

  const visible = useMemo(() => {
    let base = assignments;
    if (user?.role === 'student' && user.classId) {
      base = base.filter((a) => a.classId === user.classId);
    } else if (user?.role === 'faculty' && user.assignedClassIds) {
      base = base.filter((a) => user.assignedClassIds?.includes(a.classId));
    }
    if (statusFilter !== 'all') {
      base = base.filter((a) => a.status === statusFilter);
    }
    return base;
  }, [assignments, user, statusFilter]);

  const { register, handleSubmit, reset } = useForm<AssignmentForm>({
    resolver: zodResolver(assignmentSchema) as any,
    defaultValues: {
      subjectId: subjects[0]?.id || 'sub-cs301',
      classId: classes[0]?.id || 'cls-cs-a',
      dueDate: '2026-12-16',
      maxMarks: 100,
    },
  });

  const onSubmit = (values: AssignmentForm) => {
    const subj = subjects.find((s) => s.id === values.subjectId);
    const cls = classes.find((c) => c.id === values.classId);
    addAssignment({
      title: values.title,
      description: values.description,
      subjectId: values.subjectId,
      subjectName: subj?.name || 'Coursework',
      classId: values.classId,
      className: cls?.name || 'CS-3A',
      facultyId: user?.uid || 'fac-01',
      facultyName: user?.name || 'Faculty',
      dueDate: values.dueDate,
      maxMarks: values.maxMarks,
      totalStudents: cls?.studentCount || 60,
      submittedCount: 0,
      studentSubmitted: false,
      status: 'Open',
    });
    showToast('Assignment Published', `${values.title} assigned to ${cls?.name}.`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignment Management"
        breadcrumb="Academics / Assignments"
        description="Track coursework deliverables, deadlines, and student submission progress."
        actions={
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Filter assignments by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-700 rounded-lg"
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Closed">Closed</option>
            </select>
            {isStaff && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create Assignment</span>
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visible.map((asg) => {
          const pct = Math.round((asg.submittedCount / Math.max(1, asg.totalStudents)) * 100);
          return (
            <DashboardCard key={asg.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#4779E8]">
                    {asg.className} · {asg.subjectName}
                  </span>
                  <h3 className="text-sm font-bold text-[#202936] dark:text-white mt-0.5">
                    {asg.title}
                  </h3>
                </div>
                <StatusBadge label={user?.role === 'student' && asg.studentSubmitted ? 'Submitted' : asg.status} />
              </div>

              <p className="text-xs text-[#788392] dark:text-slate-400 mt-2 leading-relaxed">
                {asg.description}
              </p>

              <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 flex items-center justify-between text-xs text-[#788392] dark:text-slate-400">
                <span>Faculty: {asg.facultyName}</span>
                <span className="font-mono tabular-nums">
                  Due {asg.dueDate} · {asg.maxMarks} pts
                </span>
              </div>

              {isStaff ? (
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-2 bg-[#EEF2F8] dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#239F91] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-semibold tabular-nums">
                    {asg.submittedCount}/{asg.totalStudents} ({pct}%)
                  </span>
                </div>
              ) : (
                <div className="mt-3 flex items-center justify-between">
                  {asg.studentSubmitted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#239F91]">
                      <CheckCircle2 className="w-4 h-4" />
                      Submitted {asg.studentScore ? `· Score: ${asg.studentScore}/${asg.maxMarks}` : ''}
                    </span>
                  ) : asg.status !== 'Closed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        submitAssignment(asg.id);
                        showToast('Assignment Submitted', `${asg.title} submitted for review.`);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors"
                    >
                      Submit Assignment
                    </button>
                  ) : (
                    <span className="text-xs text-[#788392]">Submission window closed</span>
                  )}
                </div>
              )}
            </DashboardCard>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish New Assignment">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Assignment Title</label>
            <input {...register('title')} placeholder="Distributed Snapshot Protocol" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Instructions</label>
            <textarea rows={3} {...register('description')} placeholder="Describe requirements and evaluation criteria..." className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Subject</label>
              <select {...register('subjectId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Target Class</label>
              <select {...register('classId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Due Date</label>
              <input type="date" {...register('dueDate')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Max Marks</label>
              <input type="number" {...register('maxMarks')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Publish</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
