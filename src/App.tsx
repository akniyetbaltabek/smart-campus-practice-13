import { useMemo, useState } from 'react';
import {
  Clock,
  DoorClosed,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Building2,
  Ban,
  Sparkles,
  Info,
} from 'lucide-react';
import type { Booking, Decision } from './types';
import { ROOMS, INITIAL_BOOKINGS } from './data';
import { toMinutes, minutesToLabel } from './timeUtils';
import { checkAvailability } from './availability';
import {
  deriveReasonCode,
  explainAvailabilityWithFallback,
} from './explainAvailability';
import { Timeline } from './Timeline';

function App() {
  const [bookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [roomId, setRoomId] = useState<string>(ROOMS[0].id);
  const [startTime, setStartTime] = useState<string>('10:00');
  const [endTime, setEndTime] = useState<string>('11:00');
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('08:00');

  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  const currentTime = toMinutes(currentTimeStr);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);

  const selectedRoom = useMemo(
    () => ROOMS.find((r) => r.id === roomId) ?? ROOMS[0],
    [roomId],
  );

  const roomBookings = useMemo(
    () => bookings.filter((b) => b.room === roomId).sort((a, b) => a.start - b.start),
    [bookings, roomId],
  );

  const handleCheck = () => {
    setDecision(checkAvailability(selectedRoom, start, end, currentTime, bookings));
    setExplanation(null);
  };

  const handleExplain = () => {
    if (!decision) return;
    const result = explainAvailabilityWithFallback({
      roomLabel: selectedRoom.name,
      startLabel: minutesToLabel(start),
      endLabel: minutesToLabel(end),
      isAvailable: decision.status === 'available',
      reasonCode: deriveReasonCode(decision),
    });
    setExplanation(result.explanation);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-sky-700 to-cyan-600 text-white shadow-lg">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-2.5 ring-1 ring-white/25 backdrop-blur-sm">
              <CalendarClock className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Smart Campus Room Availability Checker
              </h1>
              <p className="text-sm text-sky-100">
                Check whether a room is free for your chosen time slot.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Form panel */}
          <section className="lg:col-span-2 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">Check a room</h2>
            <p className="mt-1 text-sm text-slate-500">
              Pick a room and an interval, then press Check Availability.
            </p>

            <div className="mt-5 space-y-5">
              {/* Room select */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  Room
                </label>
                <select
                  value={roomId}
                  onChange={(e) => {
                    setRoomId(e.target.value);
                    setDecision(null);
                    setExplanation(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                >
                  {ROOMS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.building}
                      {r.blocked ? ' (blocked)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start time */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Start time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setDecision(null);
                    setExplanation(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>

              {/* End time */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Clock className="h-4 w-4 text-slate-400" />
                  End time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    setDecision(null);
                    setExplanation(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>

              {/* Current time */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Current time
                </label>
                <input
                  type="time"
                  value={currentTimeStr}
                  onChange={(e) => {
                    setCurrentTimeStr(e.target.value);
                    setDecision(null);
                    setExplanation(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                />
              </div>

              {/* Duration hint */}
              <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200">
                Duration: <span className="font-medium text-slate-700">{end - start} min</span>
                {end - start > 120 && (
                  <span className="ml-2 font-medium text-amber-600">— exceeds 120 min limit</span>
                )}
              </div>

              <button
                onClick={handleCheck}
                className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 active:scale-[0.99]"
              >
                Check Availability
              </button>
            </div>
          </section>

          {/* Results + schedule */}
          <section className="lg:col-span-3 space-y-6">
            {/* Room info card */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{selectedRoom.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {selectedRoom.building}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> Seats {selectedRoom.capacity}
                    </span>
                    <span className="flex items-center gap-1">
                      <DoorClosed className="h-3.5 w-3.5" /> {selectedRoom.id}
                    </span>
                  </div>
                </div>
                {selectedRoom.blocked ? (
                  <span className="flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-red-200">
                    <Ban className="h-3.5 w-3.5" /> Blocked
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                    <DoorClosed className="h-3.5 w-3.5" /> Active
                  </span>
                )}
              </div>
            </div>

            {/* Decision panel */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <h2 className="text-base font-semibold text-slate-900">Result</h2>

              {!decision && (
                <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
                  Choose a room and interval, then press Check Availability.
                </div>
              )}

              {decision && decision.status === 'available' && (
                <div className="mt-4 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 flex-shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">Available</p>
                    <p className="mt-0.5 text-sm text-emerald-700">
                      {selectedRoom.name} is free from {minutesToLabel(start)} to{' '}
                      {minutesToLabel(end)}.
                    </p>
                  </div>
                </div>
              )}

              {decision && decision.status === 'unavailable' && (
                <div className="mt-4 flex items-start gap-3 rounded-xl bg-red-50 p-4 ring-1 ring-red-200">
                  <XCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-600" />
                  <div>
                    <p className="text-sm font-semibold text-red-800">Unavailable</p>
                    <ul className="mt-1 list-inside list-disc space-y-0.5 text-sm text-red-700">
                      {decision.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {decision && (
                <button
                  onClick={handleExplain}
                  disabled={!decision}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Sparkles className="h-4 w-4" />
                  Explain Availability
                </button>
              )}
            </div>

            {explanation !== null && (
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-amber-200 sm:p-6">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <h2 className="text-base font-semibold text-slate-900">
                    AI-generated explanation (mock mode)
                  </h2>
                </div>
                <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-slate-700 ring-1 ring-amber-100">
                  {explanation}
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <Info className="h-3.5 w-3.5" />
                  Not a booking confirmation.
                </div>
              </div>
            )}

            {/* Full day schedule timeline */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Daily schedule — {selectedRoom.name}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Existing bookings and your requested interval shown on a 24-hour timeline.
              </p>
              <Timeline
                bookings={roomBookings}
                candidateStart={start}
                candidateEnd={end}
                showCandidate={true}
                blocked={selectedRoom.blocked}
              />
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-slate-400 sm:px-6">
        Fictional sample data — no real bookings are stored or changed.
      </footer>
    </div>
  );
}

export default App;
