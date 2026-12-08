import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumb?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, breadcrumb, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div className="min-w-0">
        {breadcrumb && (
          <p className="text-xs font-medium text-[#788392] dark:text-slate-400 mb-1">
            {breadcrumb}
          </p>
        )}
        <h1 className="text-2xl font-bold text-[#202936] dark:text-white tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#788392] dark:text-slate-400 mt-1 max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
}
