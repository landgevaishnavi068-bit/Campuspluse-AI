import { AlertTriangle, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';

export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-[#DDF8E9] text-[#176842] dark:bg-emerald-950/60 dark:text-emerald-300',
  info: 'bg-[#DCEFF5] text-[#1B5B78] dark:bg-sky-950/60 dark:text-sky-300',
  warning: 'bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300',
  danger: 'bg-[#FCE4E6] text-[#9F2432] dark:bg-rose-950/60 dark:text-rose-300',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function inferStatusTone(status: string): StatusTone {
  const s = status.toLowerCase();
  if (['excellent', 'present', 'active', 'results published', 'completed', 'success', 'submitted'].includes(s)) {
    return 'success';
  }
  if (['good', 'open', 'scheduled', 'lecture', 'info'].includes(s)) {
    return 'info';
  }
  if (['due soon', 'late', 'half day', 'on leave', 'pending'].includes(s)) {
    return 'warning';
  }
  if (['at risk', 'probation', 'absent', 'denied', 'closed'].includes(s)) {
    return 'danger';
  }
  return 'neutral';
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const resolved = tone ?? inferStatusTone(label);

  const Icon =
    resolved === 'success'
      ? CheckCircle2
      : resolved === 'warning'
        ? Clock
        : resolved === 'danger'
          ? label.toLowerCase() === 'absent' || label.toLowerCase() === 'denied'
            ? XCircle
            : AlertTriangle
          : Info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[resolved]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
