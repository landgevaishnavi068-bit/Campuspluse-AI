import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pin, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCampus } from '../context/CampusContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from '../components/ui/Avatar';
import { DashboardCard } from '../components/ui/DashboardCard';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import type { Announcement } from '../types/campus';

const announcementSchema = z.object({
  title: z.string().min(4),
  summary: z.string().min(8),
  content: z.string().min(10),
  category: z.enum(['Academic', 'Administration', 'Examination', 'Campus Life']),
});

type AnnForm = z.infer<typeof announcementSchema>;

export function AnnouncementsPage() {
  const { user } = useAuth();
  const { announcements, addAnnouncement } = useCampus();
  const { showToast } = useToast();
  const [category, setCategory] = useState('all');
  const [open, setOpen] = useState(false);

  const isStaff = user?.role === 'admin' || user?.role === 'faculty';

  const visible = useMemo(() => {
    return announcements
      .filter((a) => !user || a.targetRoles.includes(user.role))
      .filter((a) => category === 'all' || a.category === category);
  }, [announcements, user, category]);

  const { register, handleSubmit, reset } = useForm<AnnForm>({
    resolver: zodResolver(announcementSchema) as any,
    defaultValues: { category: 'Academic' },
  });

  const onSubmit = (values: AnnForm) => {
    addAnnouncement({
      ...values,
      authorName: user?.name || 'Campus Administration',
      authorRole: user?.designation || 'Administrator',
      authorAvatarKey: user?.avatarKey,
      publishedDate: new Date().toISOString().slice(0, 10),
      targetRoles: ['admin', 'faculty', 'student'],
    });
    showToast('Announcement Published', `${values.title} is now live on the campus board.`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Announcements"
        breadcrumb="Campus Connect / Announcements"
        description="Official notices, academic advisories, examination circulars, and campus updates."
        actions={
          <div className="flex items-center gap-2.5">
            <select
              aria-label="Filter announcements by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-700 rounded-lg"
            >
              <option value="all">All Categories</option>
              <option value="Academic">Academic</option>
              <option value="Examination">Examination</option>
              <option value="Administration">Administration</option>
              <option value="Campus Life">Campus Life</option>
            </select>
            {isStaff && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#239F91] hover:bg-[#1C8579] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Post Notice</span>
              </button>
            )}
          </div>
        }
      />

      <div className="space-y-4">
        {visible.map((ann: Announcement) => (
          <DashboardCard key={ann.id}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <Avatar name={ann.authorName} avatarKey={ann.authorAvatarKey} size="md" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#4779E8]">{ann.category}</span>
                    <span className="text-xs text-[#788392]">·</span>
                    <span className="text-xs text-[#788392] tabular-nums">{ann.publishedDate}</span>
                    {ann.pinned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#239F91]">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#202936] dark:text-white mt-1">
                    {ann.title}
                  </h3>
                  <p className="text-xs font-medium text-[#475569] dark:text-slate-300 mt-1">
                    {ann.summary}
                  </p>
                  <p className="text-xs text-[#788392] dark:text-slate-400 mt-2 leading-relaxed max-w-3xl">
                    {ann.content}
                  </p>
                  <p className="text-[11px] text-[#788392] dark:text-slate-400 mt-3">
                    Posted by {ann.authorName} · {ann.authorRole}
                  </p>
                </div>
              </div>
            </div>
          </DashboardCard>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish Campus Announcement">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Headline</label>
            <input {...register('title')} placeholder="e.g. Spring Course Pre-Registration Opens" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <select {...register('category')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="Academic">Academic</option>
              <option value="Examination">Examination</option>
              <option value="Administration">Administration</option>
              <option value="Campus Life">Campus Life</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Short Summary</label>
            <input {...register('summary')} placeholder="One-line summary for notice board" className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Full Notice Details</label>
            <textarea rows={3} {...register('content')} className="w-full px-3 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700 bg-white dark:bg-slate-800" />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-[#E8ECF2] dark:border-slate-700">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#239F91] text-white">Publish Notice</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
