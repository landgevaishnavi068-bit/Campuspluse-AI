export function LoadingState({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3 animate-pulse">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
            <div className="h-2.5 bg-slate-100 dark:bg-slate-800/70 rounded w-1/2" />
          </div>
          <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800/70 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  );
}
