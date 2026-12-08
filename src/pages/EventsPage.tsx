import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Check, MapPin, Plus, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { DashboardCard } from '../components/ui/DashboardCard';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';

const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(8),
  date: z.string().min(4),
  time: z.string().min(3),
  organizer: z.string().min(2),
  venue: z.string().min(2),
  category: z.enum(['Workshop', 'Symposium', 'Cultural', 'Sports', 'Career']),
});

type EventForm = z.infer<typeof eventSchema>;

const BAR_COLORS: Record<string, string> = {
  teal: 'bg-[#239F91]',
  blue: 'bg-[#4779E8]',
  purple: 'bg-[#8054D9]',
  amber: 'bg-amber-500',
};

export function EventsPage() {
  const { user } = useAuth();
  const { events, addEvent, toggleEventRsvp } = useCampus();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);

  const isStaff = user?.role === 'admin' || user?.role === 'faculty';

  const { register, handleSubmit, reset } = useForm<EventForm>({
    resolver: zodResolver(eventSchema) as any,
    defaultValues: { date: '2026-12-21', time: '02:00 PM', category: 'Workshop' },
  });

  const onSubmit = (values: EventForm) => {
    addEvent({
      ...values,
      accentColor: values.category === 'Career' ? 'blue' : values.category === 'Symposium' ? 'teal' : 'purple',
      rsvpCount: 1,
      userRsvped: true,
    });
    showToast('Event Scheduled', `${values.title} added to campus calendar.`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Events"
        breadcrumb="Campus Connect / Events"
        description="Symposiums, career fairs, hackathons, and student club programs."
        actions={
          isStaff && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Event</span>
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {events.map((evt) => (
          <DashboardCard key={evt.id}>
            <div className="flex items-start gap-3.5">
              <span
                className={`w-1.5 h-14 rounded-full shrink-0 mt-0.5 ${
                  BAR_COLORS[evt.accentColor] || 'bg-[#239F91]'
                }`}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#4779E8]">
                    {evt.category} · {evt.organizer}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#788392] tabular-nums">
                    <Users className="w-3.5 h-3.5" /> {evt.rsvpCount} attending
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#202936] dark:text-white mt-1">
                  {evt.title}
                </h3>
                <p className="text-xs text-[#788392] dark:text-slate-400 mt-1.5 leading-relaxed">
                  {evt.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 text-xs text-[#475569] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#239F91]" />
                      {evt.date} · {evt.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4779E8]" />
                      {evt.venue}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleEventRsvp(evt.id);
                      showToast(
                        evt.userRsvped ? 'RSVP Cancelled' : 'RSVP Confirmed',
                        evt.title
                      );
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      evt.userRsvped
                        ? 'bg-[#DDF8E9] text-[#176842] dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-[#239F91] hover:bg-[#1C8579] text-white'
                    }`}
                  >
                    {evt.userRsvped && <Check className="w-3.5 h-3.5" />}
                    <span>{evt.userRsvped ? 'Registered' : 'RSVP'}</span>
                  </button>
                </div>
              </div>
            </div>
          </DashboardCard>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule Campus Event">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Event Title</label>
            <input {...register('title')} placeholder="Winter Research Colloquium" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea rows={2} {...register('description')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input type="date" {...register('date')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Time</label>
              <input {...register('time')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select {...register('category')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="Workshop">Workshop</option>
                <option value="Symposium">Symposium</option>
                <option value="Career">Career</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Organizer</label>
              <input {...register('organizer')} placeholder="AI Guild" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Venue</label>
              <input {...register('venue')} placeholder="Turing Hall" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Save Event</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
