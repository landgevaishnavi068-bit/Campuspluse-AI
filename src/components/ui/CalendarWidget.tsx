import { useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CampusEvent } from '../../types/campus';

interface CalendarWidgetProps {
  events: CampusEvent[];
  onSelectEvent?: (event: CampusEvent) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function CalendarWidget({ events, onSelectEvent }: CalendarWidgetProps) {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => startOfMonth(today));
  const [selectedDay, setSelectedDay] = useState<Date>(today);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CampusEvent[]>();
    events.forEach((evt) => {
      const list = map.get(evt.date) || [];
      list.push(evt);
      map.set(evt.date, list);
    });
    return map;
  }, [events]);

  const selectedKey = format(selectedDay, 'yyyy-MM-dd');
  const selectedEvents = eventsByDate.get(selectedKey) || [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-[#202936] dark:text-slate-100">
          {format(currentMonth, 'MMMM yyyy')}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
            className="p-1.5 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[#788392] hover:text-[#202936] dark:hover:text-white hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrentMonth(startOfMonth(today));
              setSelectedDay(today);
            }}
            className="px-2 py-1 text-[11px] font-medium rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[#788392] hover:text-[#202936] dark:hover:text-white hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            className="p-1.5 rounded-lg border border-[#E8ECF2] dark:border-slate-700 text-[#788392] hover:text-[#202936] dark:hover:text-white hover:bg-[#EEF2F8] dark:hover:bg-slate-800 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-[11px] font-semibold text-[#788392] dark:text-slate-400 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((day) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayEvents = eventsByDate.get(dateKey) || [];
          const inMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, selectedDay);

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`relative h-8 rounded-lg text-xs font-medium tabular-nums flex flex-col items-center justify-center transition-colors ${
                isToday
                  ? 'bg-[#239F91] text-white font-semibold'
                  : isSelected
                    ? 'bg-[#DCEFF5] dark:bg-sky-900/60 text-[#202936] dark:text-white ring-1 ring-[#4779E8]/50'
                    : inMonth
                      ? 'text-[#202936] dark:text-slate-200 hover:bg-[#EEF2F8] dark:hover:bg-slate-800'
                      : 'text-[#788392]/45 dark:text-slate-600'
              }`}
            >
              <span>{format(day, 'd')}</span>
              {dayEvents.length > 0 && (
                <span
                  className={`w-1 h-1 rounded-full mt-0.5 ${
                    isToday ? 'bg-white' : 'bg-[#4779E8]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-[#E8ECF2] dark:border-slate-800 flex-1 flex flex-col justify-end">
        <p className="text-[11px] font-semibold text-[#788392] dark:text-slate-400 mb-1.5">
          {format(selectedDay, 'MMM d, yyyy')}
        </p>
        {selectedEvents.length === 0 ? (
          <p className="text-xs text-[#788392] dark:text-slate-400">
            No scheduled campus events on this date.
          </p>
        ) : (
          <div className="space-y-1.5">
            {selectedEvents.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => onSelectEvent?.(evt)}
                className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#EEF2F8]/80 dark:bg-slate-800/70 hover:bg-[#DCEFF5]/70 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="text-xs font-medium text-[#202936] dark:text-slate-100 truncate">
                  {evt.title}
                </span>
                <span className="text-[11px] text-[#788392] dark:text-slate-400 tabular-nums shrink-0">
                  {evt.time}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
