import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export type StatPastelVariant = 'blue' | 'green' | 'purple' | 'rose';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: StatPastelVariant;
  trend?: string;
  trendPositive?: boolean;
  subtitle?: string;
  onClick?: () => void;
}

const VARIANT_STYLES: Record<
  StatPastelVariant,
  { card: string; iconBg: string; iconColor: string }
> = {
  blue: {
    card: 'bg-[#DCEFF5] dark:bg-sky-950/40 border-[#CBE4EE] dark:border-sky-900/60',
    iconBg: 'bg-white/85 dark:bg-sky-900/70',
    iconColor: 'text-[#2B6CB0] dark:text-sky-300',
  },
  green: {
    card: 'bg-[#DDF8E9] dark:bg-emerald-950/40 border-[#C6EED8] dark:border-emerald-900/60',
    iconBg: 'bg-white/85 dark:bg-emerald-900/70',
    iconColor: 'text-[#239F91] dark:text-emerald-300',
  },
  purple: {
    card: 'bg-[#F0E5FA] dark:bg-purple-950/40 border-[#E2D0F4] dark:border-purple-900/60',
    iconBg: 'bg-white/85 dark:bg-purple-900/70',
    iconColor: 'text-[#8054D9] dark:text-purple-300',
  },
  rose: {
    card: 'bg-[#FCE4E6] dark:bg-rose-950/40 border-[#F5CED2] dark:border-rose-900/60',
    iconBg: 'bg-white/85 dark:bg-rose-900/70',
    iconColor: 'text-[#D93848] dark:text-rose-300',
  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'blue',
  trend,
  trendPositive = true,
  subtitle,
  onClick,
}: StatCardProps) {
  const styles = VARIANT_STYLES[variant];
  const Comp = onClick ? 'button' : 'div';

  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full rounded-xl border p-4 transition-all duration-200 ${styles.card} ${
        onClick ? 'hover:shadow-sm hover:-translate-y-0.5 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#475569] dark:text-slate-300 truncate">{title}</p>
          <p className="text-2xl font-bold text-[#202936] dark:text-white mt-1.5 tabular-nums tracking-tight">
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-xs ${styles.iconBg}`}
        >
          <Icon className={`w-5 h-5 ${styles.iconColor}`} aria-hidden="true" />
        </div>
      </div>

      {(trend || subtitle) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                trendPositive
                  ? 'text-[#186843] dark:text-emerald-300'
                  : 'text-[#9F2432] dark:text-rose-300'
              }`}
            >
              {trendPositive ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="text-[#64748B] dark:text-slate-400 truncate">{subtitle}</span>
          )}
        </div>
      )}
    </Comp>
  );
}
