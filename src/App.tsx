import { useEffect, useState, type FormEvent } from 'react';
import { X, ExternalLink, Check, Trash2 } from 'lucide-react';
import {
  FILM_ARCHIVE,
  SCHEDULE_SESSIONS,
  SOURCE_YOUTUBE,
  type FilmArchiveItem,
  type ScheduleSession,
} from './data/guruContent';
import { HeroCinema } from './components/HeroCinema';
import { VrSanctuaryStage } from './components/VrSanctuaryStage';
import { AnimatedQuotesStage } from './components/AnimatedQuotesStage';
import { TeachingsAndFilms } from './components/TeachingsAndFilms';
import { ScheduleSection } from './components/ScheduleSection';

interface ReservationRecord {
  sessionId: string;
  name: string;
  email: string;
  attendance: 'In-Person' | 'Online / VR Stream';
  confirmedAt: string;
}

const STORAGE_KEY = 'guru_rahesh_reservations_v1';

function loadReservations(): ReservationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lightboxFilm, setLightboxFilm] = useState<FilmArchiveItem | null>(null);
  const [bookingSession, setBookingSession] = useState<ScheduleSession | null>(null);
  const [reservations, setReservations] = useState<ReservationRecord[]>(() => loadReservations());

  // Booking form fields
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [attendance, setAttendance] = useState<'In-Person' | 'Online / VR Stream'>(
    'Online / VR Stream',
  );
  const [formNotice, setFormNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  // ESC closes active lightbox or booking modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxFilm(null);
        setBookingSession(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openSessionModal = (session: ScheduleSession) => {
    setBookingSession(session);
    setAttendance(
      session.mode === '360° VR Sanctuary' ? 'Online / VR Stream' : 'In-Person',
    );
    setFormNotice(null);
  };

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingSession) return;
    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      setFormNotice('Please enter both your name and email address.');
      return;
    }

    const record: ReservationRecord = {
      sessionId: bookingSession.id,
      name: trimmedName,
      email: trimmedEmail,
      attendance,
      confirmedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setReservations((prev) => [
      ...prev.filter((r) => r.sessionId !== bookingSession.id),
      record,
    ]);
    setFormNotice('Your seat has been reserved.');
  };

  const handleCancelReservation = (sessionId: string) => {
    setReservations((prev) => prev.filter((r) => r.sessionId !== sessionId));
    setFormNotice('Reservation cancelled.');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeReservation = bookingSession
    ? reservations.find((r) => r.sessionId === bookingSession.id)
    : undefined;

  return (
    <div className="min-h-screen bg-[#070709] text-[#F4F1EA]">
      {/* Strict 3-Zone Top Bar Contract (single row, gap-8, no extra pills/badges) */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#070709]/92">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#hero"
            className="font-display text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 transition-colors hover:text-[#D9A441]"
          >
            Guru Rahesh
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C7C2B8]"
          >
            <a
              href="#teachings"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EA] hover:underline hover:decoration-[#D9A441] hover:underline-offset-8"
            >
              Teachings
            </a>
            <a
              href="#vr-sanctuary"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EA] hover:underline hover:decoration-[#D9A441] hover:underline-offset-8"
            >
              VR Sanctuary
            </a>
            <a
              href="#quotes"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EA] hover:underline hover:decoration-[#D9A441] hover:underline-offset-8"
            >
              Quotes
            </a>
            <a
              href="#films"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EA] hover:underline hover:decoration-[#D9A441] hover:underline-offset-8"
            >
              Films
            </a>
            <a
              href="#schedule"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F1EA] hover:underline hover:decoration-[#D9A441] hover:underline-offset-8"
            >
              Schedule
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openSessionModal(SCHEDULE_SESSIONS[0])}
              className="rounded-lg bg-[#D9A441] px-4 py-2 text-xs font-semibold text-[#070709] transition-colors duration-200 hover:bg-[#E5B55A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve Seat
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Split Hero Cinema Teaching Theater */}
        <HeroCinema
          onOpenCinemaLightbox={(startSeconds = 0) =>
            setLightboxFilm({
              ...FILM_ARCHIVE[0],
              startSeconds,
            })
          }
          onJumpToVr={() => scrollToSection('vr-sanctuary')}
          onOpenReserve={() => scrollToSection('schedule')}
        />

        {/* Editorial Marquee Ribbon Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-white/[0.08] bg-[#0B0B10] py-3.5"
        >
          <div className="flex w-max animate-marquee whitespace-nowrap text-xs tracking-[0.18em] text-[#A6A29A]">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8">
                <span>removing the veil</span>
                <span className="text-[#D9A441]">·</span>
                <span>golden lotus awakening</span>
                <span className="text-[#D9A441]">·</span>
                <span>stillness before action</span>
                <span className="text-[#D9A441]">·</span>
                <span>360° vr meditation sanctuary</span>
                <span className="text-[#D9A441]">·</span>
                <span>kerala contemplative cinema</span>
                <span className="text-[#D9A441]">·</span>
                <span>humanity beyond division</span>
                <span className="text-[#D9A441]">·</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Interactive 3D / VR Sanctuary & VFX Stage */}
        <VrSanctuaryStage />

        {/* 3. Animated Wisdom Quotes Cinema Stage */}
        <AnimatedQuotesStage />

        {/* 4. Four Pillars of Teaching & Attached Source Film Archive */}
        <TeachingsAndFilms onOpenFilmModal={(film) => setLightboxFilm(film)} />

        {/* 5. Filterable Teaching & Satsang Schedule */}
        <ScheduleSection
          reservedIds={reservations.map((r) => r.sessionId)}
          onReserveSession={openSessionModal}
        />
      </main>

      {/* Clean Minimal Editorial Footer */}
      <footer className="border-t border-white/[0.08] bg-[#050507] py-12">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <p className="font-display text-xl font-medium text-[#F4F1EA]">Guru Rahesh</p>
            <p className="mt-1 text-xs text-[#8F8B83]">
              Malabar Sanctuary, Kerala · Teachings, Cinema &amp; Spatial Stillness
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#A6A29A]">
            <a href="#teachings" className="transition-colors hover:text-[#F4F1EA]">
              Teachings
            </a>
            <a href="#vr-sanctuary" className="transition-colors hover:text-[#F4F1EA]">
              VR Sanctuary
            </a>
            <a href="#quotes" className="transition-colors hover:text-[#F4F1EA]">
              Quotes
            </a>
            <a href="#schedule" className="transition-colors hover:text-[#F4F1EA]">
              Schedule
            </a>
            <a
              href={SOURCE_YOUTUBE.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#D9A441] transition-colors hover:text-[#F4F1EA]"
            >
              <span>Reference Short</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Fullscreen 16:9 Cinema Lightbox Modal — Plays Exclusively the Attached YouTube Short */}
      {lightboxFilm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
          onClick={() => setLightboxFilm(null)}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0B10]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="min-w-0">
                <h3
                  id="lightbox-title"
                  className="truncate font-display text-2xl font-medium text-[#F4F1EA]"
                >
                  {lightboxFilm.title}
                </h3>
                <p className="text-xs text-[#A6A29A]">
                  {lightboxFilm.format} · {lightboxFilm.sourceLabel} ·{' '}
                  <span className="font-mono tabular-nums text-[#D9A441]">
                    {lightboxFilm.duration}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxFilm(null)}
                aria-label="Close cinema viewer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121218] text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-video w-full overflow-hidden bg-[#070709]">
              <img
                src={lightboxFilm.thumbnail}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-[50%_24%] blur-[14px] brightness-70"
              />
              <div className="relative z-10 flex h-full w-full items-center justify-center">
                <div className="short-edge-feather h-full aspect-[9/16] overflow-hidden">
                  <iframe
                    src={`${SOURCE_YOUTUBE.lightboxEmbedUrl}&start=${lightboxFilm.startSeconds}`}
                    title={lightboxFilm.title}
                    className="h-full w-full scale-[1.14] origin-[50%_28%]"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 text-sm text-[#C7C2B8]">
              <p className="max-w-2xl">{lightboxFilm.caption}</p>
              <a
                href={SOURCE_YOUTUBE.shortUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9A441] hover:text-[#F4F1EA] whitespace-nowrap"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Seat Reservation Modal */}
      {bookingSession && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-6"
          onClick={() => setBookingSession(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#0E0E13] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#D9A441]">
                  {bookingSession.date} · {bookingSession.time}
                </p>
                <h3
                  id="booking-title"
                  className="mt-1.5 font-display text-2xl font-medium text-[#F4F1EA] sm:text-3xl"
                >
                  {bookingSession.title}
                </h3>
                <p className="mt-1 text-xs text-[#A6A29A]">{bookingSession.location}</p>
              </div>

              <button
                type="button"
                onClick={() => setBookingSession(null)}
                aria-label="Close booking dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#A6A29A] transition-colors hover:border-[#D9A441] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {activeReservation ? (
              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-[#D9A441]/35 bg-[#15130E] p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#D9A441]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Reservation Confirmed</span>
                  </div>
                  <p className="mt-2 text-sm text-[#F4F1EA]">
                    Reserved for <span className="font-medium">{activeReservation.name}</span> (
                    {activeReservation.email}) via{' '}
                    <span className="font-medium">{activeReservation.attendance}</span>.
                  </p>
                  <p className="mt-1 text-xs text-[#A6A29A]">
                    Saved on {activeReservation.confirmedAt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleCancelReservation(bookingSession.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#C7C2B8] transition-colors hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel Reservation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingSession(null)}
                    className="rounded-lg bg-[#D9A441] px-5 py-2 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5B55A] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="guest-name"
                    className="block text-xs font-medium text-[#C7C2B8]"
                  >
                    Full Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#D9A441] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guest-email"
                    className="block text-xs font-medium text-[#C7C2B8]"
                  >
                    Email Address
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#D9A441] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#C7C2B8]">
                    Attendance Mode
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['In-Person', 'Online / VR Stream'] as const).map((modeOption) => (
                      <button
                        key={modeOption}
                        type="button"
                        onClick={() => setAttendance(modeOption)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          attendance === modeOption
                            ? 'border-[#D9A441] bg-[#D9A441]/15 text-[#F4F1EA]'
                            : 'border-white/10 bg-[#070709] text-[#A6A29A] hover:border-white/25'
                        }`}
                      >
                        {modeOption}
                      </button>
                    ))}
                  </div>
                </div>

                {formNotice && (
                  <p className="text-xs text-[#D9A441]" role="status">
                    {formNotice}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingSession(null)}
                    className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-[#C7C2B8] transition-colors hover:text-[#F4F1EA] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#D9A441] px-5 py-2 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5B55A] cursor-pointer"
                  >
                    Confirm Seat
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
