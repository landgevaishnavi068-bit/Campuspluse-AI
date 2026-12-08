import type { ReactNode } from 'react';
import { DashboardCard } from './DashboardCard';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  footer,
  className = '',
}: ChartCardProps) {
  return (
    <DashboardCard title={title} subtitle={subtitle} action={action} className={className}>
      <div className="flex flex-col h-full justify-between">
        <div>{children}</div>
        {footer && (
          <div className="mt-4 pt-3.5 border-t border-[#E8ECF2] dark:border-slate-800">
            {footer}
          </div>
        )}
      </div>
    </DashboardCard>
  );
}
