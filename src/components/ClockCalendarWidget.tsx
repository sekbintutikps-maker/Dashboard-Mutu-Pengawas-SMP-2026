import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import type { AgendaItem } from '../types/simMutu';
import {
  WEEKDAY_SHORT_ID,
  buildCalendarMonthGrid,
  formatIndonesianDate,
  formatIndonesianShortDate,
  formatIndonesianTime,
  formatMonthYearId,
  toIsoDateString,
} from '../utils/simMutuLogic';

function useLiveClock(): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

interface MonthlyCalendarPanelProps {
  now: Date;
  agenda: AgendaItem[];
  compact?: boolean;
}

function MonthlyCalendarPanel({ now, agenda, compact = false }: MonthlyCalendarPanelProps) {
  const todayIso = toIsoDateString(now);
  const [viewYear, setViewYear] = useState<number>(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => now.getMonth());
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);

  const cells = useMemo(
    () => buildCalendarMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const agendaByDate = useMemo(() => {
    const map = new Map<string, AgendaItem[]>();
    for (const item of agenda) {
      const existing = map.get(item.tanggal) ?? [];
      existing.push(item);
      map.set(item.tanggal, existing);
    }
    return map;
  }, [agenda]);

  const selectedAgenda = agendaByDate.get(selectedIso) ?? [];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedIso(todayIso);
  };

  const handleJumpToFirstAgenda = () => {
    if (agenda.length === 0) return;
    const firstDate = agenda[0].tanggal;
    const [yearStr, monthStr] = firstDate.split('-');
    const parsedYear = Number(yearStr);
    const parsedMonth = Number(monthStr) - 1;
    if (!Number.isNaN(parsedYear) && !Number.isNaN(parsedMonth)) {
      setViewYear(parsedYear);
      setViewMonth(parsedMonth);
      setSelectedIso(firstDate);
    }
  };

  return (
    <div className="space-y-3">
      {/* Month Navigation */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-900">
          {formatMonthYearId(viewYear, viewMonth)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleGoToday}
            className="px-2 py-1 rounded-md text-[11px] font-medium text-sky-700 hover:bg-sky-50 transition-colors"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_SHORT_ID.map((dayName, idx) => (
          <div
            key={dayName}
            className={`text-[11px] font-medium py-1 ${
              idx === 6 ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            {dayName}
          </div>
        ))}

        {/* Day Cells */}
        {cells.map((cell, idx) => {
          if (cell.day === null || cell.isoDate === null) {
            return <div key={`empty-${idx}`} className={compact ? 'h-8' : 'h-9'} aria-hidden="true" />;
          }

          const isToday = cell.isoDate === todayIso;
          const isSelected = cell.isoDate === selectedIso;
          const hasAgenda = agendaByDate.has(cell.isoDate);
          const isSunday = idx % 7 === 6;

          return (
            <button
              key={cell.isoDate}
              type="button"
              onClick={() => setSelectedIso(cell.isoDate!)}
              aria-label={`Tanggal ${cell.isoDate}${hasAgenda ? ' (Ada agenda)' : ''}`}
              aria-pressed={isSelected}
              className={`relative flex flex-col items-center justify-center rounded-lg text-xs font-mono-tabular transition-colors ${
                compact ? 'h-8' : 'h-9'
              } ${
                isToday
                  ? 'bg-sky-600 text-white font-semibold hover:bg-sky-700'
                  : isSelected
                  ? 'bg-sky-50 text-sky-900 ring-1 ring-sky-500 font-semibold'
                  : isSunday
                  ? 'text-rose-600 hover:bg-rose-50/70'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{cell.day}</span>
              {hasAgenda && (
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-1 h-1 rounded-full ${
                    isToday ? 'bg-white' : 'bg-emerald-600'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Info & Agenda */}
      <div className="pt-2.5 border-t border-slate-100 text-xs">
        <div className="flex items-center justify-between gap-2 text-slate-500">
          <span>
            Tanggal dipilih:{' '}
            <strong className="font-mono-tabular font-semibold text-slate-800">
              {selectedIso}
            </strong>
          </span>
          {agenda.length > 0 && selectedAgenda.length === 0 && (
            <button
              type="button"
              onClick={handleJumpToFirstAgenda}
              className="text-[11px] font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap"
            >
              Lihat agenda
            </button>
          )}
        </div>

        {selectedAgenda.length > 0 ? (
          <div className="mt-2 space-y-1.5">
            {selectedAgenda.map((item) => (
              <div
                key={item.id}
                className="p-2 rounded-lg bg-sky-50/70 border border-sky-200/70"
              >
                <p className="font-semibold text-slate-900 leading-snug">{item.judul}</p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {item.jenis} · {item.lokasi}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-[11px] text-slate-500">
            Tidak ada agenda pengawasan terjadwal pada tanggal ini.
          </p>
        )}
      </div>
    </div>
  );
}

export function HeaderClockCalendar({
  isOpen,
  onToggle,
  onClose,
  agenda,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  agenda: AgendaItem[];
}) {
  const now = useLiveClock();
  const timeText = formatIndonesianTime(now);
  const shortDateText = formatIndonesianShortDate(now);
  const fullDateText = formatIndonesianDate(now);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        title={`${fullDateText} · ${timeText}`}
        aria-label={`Kalender dan jam: ${shortDateText} pukul ${timeText}`}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2 px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
      >
        <Calendar className="w-4 h-4 text-sky-600 sm:hidden shrink-0" />
        <Clock className="w-3.5 h-3.5 text-sky-600 hidden sm:inline shrink-0" />
        <span className="hidden sm:inline font-mono-tabular font-semibold text-slate-800">
          {timeText}
        </span>
        <span className="hidden xl:inline text-slate-300" aria-hidden="true">
          |
        </span>
        <span className="hidden xl:inline text-slate-600 font-medium">{shortDateText}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg z-40 p-4">
          <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Waktu & Kalender Kerja
              </p>
              <p className="text-xl font-bold font-mono-tabular text-sky-800 leading-tight mt-0.5">
                {timeText}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{fullDateText}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup kalender dan jam"
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <MonthlyCalendarPanel now={now} agenda={agenda} compact />
        </div>
      )}
    </div>
  );
}

export function DashboardClockCalendarCard({ agenda }: { agenda: AgendaItem[] }) {
  const now = useLiveClock();
  const timeText = formatIndonesianTime(now);
  const fullDateText = formatIndonesianDate(now);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Kalender & Jam Digital
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{fullDateText}</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200/80">
          <Clock className="w-4 h-4 text-sky-700 shrink-0" />
          <span
            className="text-lg font-bold font-mono-tabular text-sky-900 tracking-tight"
            aria-label={`Jam digital saat ini ${timeText}`}
          >
            {timeText}
          </span>
        </div>
      </div>

      <MonthlyCalendarPanel now={now} agenda={agenda} />
    </div>
  );
}
