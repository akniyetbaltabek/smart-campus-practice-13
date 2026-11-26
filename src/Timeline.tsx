import type { Booking } from './types';
import { minutesToLabel } from './timeUtils';

interface TimelineProps {
  bookings: Booking[];
  candidateStart: number;
  candidateEnd: number;
  showCandidate: boolean;
  blocked: boolean;
}

const HOURS = Array.from({ length: 25 }, (_, i) => i);

export function Timeline({
  bookings,
  candidateStart,
  candidateEnd,
  showCandidate,
  blocked,
}: TimelineProps) {
  const pct = (min: number) => `${(min / 1440) * 100}%`;

  return (
    <div className="mt-4">
      {/* Hour axis labels */}
      <div className="relative mb-1.5 h-4 text-[10px] text-slate-400 select-none">
        {HOURS.filter((h) => h % 3 === 0).map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2 tabular-nums"
            style={{ left: pct(h * 60) }}
          >
            {h.toString().padStart(2, '0')}:00
          </span>
        ))}
      </div>

      {/* Track */}
      <div className="relative h-12 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-inset ring-slate-200">
        {/* Hour grid lines */}
        {HOURS.filter((h) => h % 3 === 0 && h !== 0 && h !== 24).map((h) => (
          <div
            key={h}
            className="absolute top-0 bottom-0 w-px bg-slate-200/80"
            style={{ left: pct(h * 60) }}
          />
        ))}

        {/* Existing bookings */}
        {bookings.map((b) => (
          <div
            key={b.id}
            className="group absolute top-1.5 bottom-1.5 flex items-center justify-center overflow-hidden rounded-md bg-sky-500/90 px-1.5 text-[10px] font-medium text-white shadow-sm ring-1 ring-sky-600/40 transition-colors hover:bg-sky-600"
            style={{ left: pct(b.start), width: pct(b.end - b.start) }}
            title={`${minutesToLabel(b.start)}–${minutesToLabel(b.end)} · ${b.bookedBy}`}
          >
            <span className="truncate tabular-nums">
              {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
            </span>
          </div>
        ))}

        {/* Candidate interval */}
        {showCandidate && candidateEnd > candidateStart && (
          <div
            className={`absolute top-1.5 bottom-1.5 flex items-center justify-center overflow-hidden rounded-md border-2 border-dashed px-1.5 text-[10px] font-semibold tabular-nums ${
              blocked
                ? 'border-red-400 bg-red-200/60 text-red-700'
                : 'border-emerald-500 bg-emerald-200/50 text-emerald-700'
            }`}
            style={{ left: pct(candidateStart), width: pct(candidateEnd - candidateStart) }}
            title={`Your request: ${minutesToLabel(candidateStart)}–${minutesToLabel(candidateEnd)}`}
          >
            <span className="truncate">
              {minutesToLabel(candidateStart)}–{minutesToLabel(candidateEnd)}
            </span>
          </div>
        )}

        {blocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200/60 text-xs font-semibold text-slate-500">
            Room blocked
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-sky-500/90 ring-1 ring-sky-600/40" />
          Existing booking
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border-2 border-dashed border-emerald-500 bg-emerald-200/50" />
          Your request
        </span>
        {bookings.length === 0 && !blocked && (
          <span className="text-slate-400">No existing bookings</span>
        )}
      </div>

      {/* Booking detail list */}
      {bookings.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100">
          {bookings.map((b) => (
            <li key={b.id} className="flex items-center justify-between py-2 text-xs">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/90" />
                <span className="font-medium tabular-nums text-slate-700">
                  {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
                </span>
              </span>
              <span className="text-slate-500">{b.bookedBy}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
