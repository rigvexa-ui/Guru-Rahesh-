import { useState } from 'react';
import { Check, Calendar, MapPin } from 'lucide-react';
import {
  SCHEDULE_SESSIONS,
  type ScheduleCategory,
  type ScheduleSession,
} from '../data/guruContent';

interface ScheduleSectionProps {
  reservedIds: string[];
  onReserveSession: (session: ScheduleSession) => void;
}

const CATEGORIES: ScheduleCategory[] = [
  'All',
  'Discourses',
  'Silence Retreats',
  'VR Satsangs',
];

export function ScheduleSection({
  reservedIds,
  onReserveSession,
}: ScheduleSectionProps) {
  const [filter, setFilter] = useState<ScheduleCategory>('All');

  const filteredSessions =
    filter === 'All'
      ? SCHEDULE_SESSIONS
      : SCHEDULE_SESSIONS.filter((s) => s.category === filter);

  return (
    <section id="schedule" className="bg-[#070709] py-20 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Header + Interactive Filter Controls */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
              Upcoming Gatherings · Kerala &amp; Global VR
            </p>
            <h2
              className="mt-2 font-display text-3xl font-medium text-[#F4F1EA] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Teaching &amp; Satsang Schedule
            </h2>
          </div>

          {/* Interactive Segmented Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter teaching schedule"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0E0E13] p-1"
          >
            {CATEGORIES.map((category) => {
              const active = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(category)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D9A441] text-[#070709]'
                      : 'text-[#B8B4AC] hover:text-[#F4F1EA]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Hairline Schedule Rows with Tabular Numerals */}
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {filteredSessions.map((session) => {
            const isReserved = reservedIds.includes(session.id);
            return (
              <div
                key={session.id}
                className="grid grid-cols-1 items-center gap-5 py-6 transition-colors hover:bg-white/[0.015] lg:grid-cols-12 lg:gap-8"
              >
                {/* Date & Time Column (Tabular Figures) */}
                <div className="lg:col-span-3">
                  <p className="font-mono text-sm font-medium tabular-nums text-[#F4F1EA]">
                    {session.date}
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#A6A29A]">
                    {session.day} · {session.time}
                  </p>
                </div>

                {/* Title & Context */}
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#D9A441]">
                    <span>{session.category}</span>
                    <span aria-hidden="true" className="text-[#A6A29A]">
                      ·
                    </span>
                    <span className="text-[#A6A29A]">{session.mode}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-2xl font-medium text-[#F4F1EA]">
                    {session.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-[#B8B4AC]">
                    {session.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#A6A29A]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#D9A441]/80" aria-hidden="true" />
                      {session.location}
                    </span>
                    <span className="font-mono tabular-nums">
                      {session.seatsLeft} seats open
                    </span>
                  </div>
                </div>

                {/* Primary Seat Action */}
                <div className="flex lg:col-span-3 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onReserveSession(session)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isReserved
                        ? 'border border-[#D9A441]/50 bg-[#D9A441]/15 text-[#D9A441] hover:bg-[#D9A441]/25'
                        : 'bg-[#F4F1EA] text-[#070709] hover:bg-[#D9A441]'
                    }`}
                  >
                    {isReserved ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Seat Reserved</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reserve Seat</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
