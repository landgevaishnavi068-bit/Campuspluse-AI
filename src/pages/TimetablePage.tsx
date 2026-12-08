import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, MapPin, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { TimetableEntry } from '../types/campus';

const DAYS: TimetableEntry['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const slotSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  subjectId: z.string().min(1),
  classId: z.string().min(1),
  room: z.string().min(2),
  type: z.enum(['Lecture', 'Lab', 'Seminar']),
});

type SlotForm = z.infer<typeof slotSchema>;

export function TimetablePage() {
  const { user } = useAuth();
  const { timetable, classes, subjects, addTimetableEntry } = useCampus();
  const { showToast } = useToast();

  const [classFilter, setClassFilter] = useState<string>(
    user?.role === 'student' && user.classId ? user.classId : 'all'
  );
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const filtered = useMemo(() => {
    return timetable.filter((t) => classFilter === 'all' || t.classId === classFilter);
  }, [timetable, classFilter]);

  const { register, handleSubmit, reset } = useForm<SlotForm>({
    resolver: zodResolver(slotSchema) as any,
    defaultValues: {
      day: 'Wednesday',
      startTime: '14:00',
      endTime: '15:00',
      subjectId: subjects[0]?.id || 'sub-cs301',
      classId: classes[0]?.id || 'cls-cs-a',
      room: 'T-301',
      type: 'Lecture',
    },
  });

  const onSubmit = (values: SlotForm) => {
    const subj = subjects.find((s) => s.id === values.subjectId);
    const cls = classes.find((c) => c.id === values.classId);
    addTimetableEntry({
      day: values.day,
      startTime: values.startTime,
      endTime: values.endTime,
      subjectId: values.subjectId,
      subjectCode: subj?.code || 'CS301',
      subjectName: subj?.name || 'Course Session',
      classId: values.classId,
      className: cls?.name || 'CS-3A',
      facultyId: subj?.facultyId || 'fac-01',
      facultyName: subj?.facultyName || 'Faculty',
      room: values.room,
      type: values.type,
    });
    showToast('Timetable Updated', `Added ${values.day} ${values.startTime} slot.`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Management"
        breadcrumb="Academics / Timetable"
        description="Weekly academic lecture, lab, and seminar timetable across campus rooms."
        actions={
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Filter timetable by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-700 rounded-lg"
            >
              <option value="all">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Slot</span>
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {DAYS.map((day) => {
          const daySlots = filtered
            .filter((s) => s.day === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <DashboardCard key={day} title={day} subtitle={`${daySlots.length} sessions`}>
              {daySlots.length === 0 ? (
                <p className="text-xs text-[#788392] dark:text-slate-400 py-4 text-center">
                  No sessions scheduled.
                </p>
              ) : (
                <div className="space-y-3">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-xl bg-[#EEF2F8]/70 dark:bg-slate-800/70 border border-[#E8ECF2] dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#4779E8]">
                          {slot.subjectCode} · {slot.className}
                        </span>
                        <StatusBadge label={slot.type} />
                      </div>
                      <p className="text-xs font-semibold text-[#202936] dark:text-slate-100 leading-snug">
                        {slot.subjectName}
                      </p>
                      <p className="text-[11px] text-[#788392] dark:text-slate-400">
                        {slot.facultyName}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#788392] dark:text-slate-400 pt-1">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" /> {slot.startTime}–{slot.endTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {slot.room}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </DashboardCard>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule Timetable Slot">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Day</label>
              <select {...register('day')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Start</label>
              <input type="time" {...register('startTime')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">End</label>
              <input type="time" {...register('endTime')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Subject</label>
              <select {...register('subjectId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Class</label>
              <select {...register('classId')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Room</label>
              <input {...register('room')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Session Type</label>
              <select {...register('type')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="Lecture">Lecture</option>
                <option value="Lab">Lab</option>
                <option value="Seminar">Seminar</option>
              </select>
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Add Slot</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
