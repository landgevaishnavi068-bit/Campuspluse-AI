import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-12 h-12 rounded-full bg-[#EEF2F8] dark:bg-slate-800 flex items-center justify-center mb-3">
        <Icon className="w-6 h-6 text-[#788392] dark:text-slate-400" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-[#202936] dark:text-slate-100">{title}</h3>
      <p className="text-xs text-[#788392] dark:text-slate-400 mt-1 max-w-sm leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
