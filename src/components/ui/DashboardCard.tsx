import type { ReactNode } from 'react';

interface DashboardCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function DashboardCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  noPadding = false,
}: DashboardCardProps) {
  return (
    <section
      className={`bg-white dark:bg-slate-900 border border-[#E8ECF2] dark:border-slate-800 rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col ${className}`}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3.5 border-b border-[#E8ECF2]/70 dark:border-slate-800/80">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[15px] font-semibold text-[#202936] dark:text-slate-100 leading-snug truncate">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs text-[#788392] dark:text-slate-400 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? 'flex-1' : 'p-5 flex-1'}>{children}</div>
    </section>
  );
}
