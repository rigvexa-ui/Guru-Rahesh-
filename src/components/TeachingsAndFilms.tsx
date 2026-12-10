import { useState } from 'react';
import { ArrowUpRight, Play, X, ExternalLink } from 'lucide-react';
import {
  FILM_ARCHIVE,
  SOURCE_YOUTUBE,
  TEACHING_PILLARS,
  type FilmArchiveItem,
  type TeachingPillar,
} from '../data/guruContent';
import { ResilientImage } from './ResilientImage';

interface TeachingsAndFilmsProps {
  onOpenFilmModal: (film: FilmArchiveItem) => void;
}

export function TeachingsAndFilms({ onOpenFilmModal }: TeachingsAndFilmsProps) {
  const [selectedTeaching, setSelectedTeaching] = useState<TeachingPillar | null>(null);

  return (
    <>
      {/* Four Core Teachings Section (Using Exclusively Frames from the Short) */}
      <section
        id="teachings"
        className="border-b border-white/[0.08] bg-[#070709] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
                Core Philosophy · Drawn from the Short
              </p>
              <h2
                className="mt-2 font-display text-3xl font-medium text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Four Pillars of Clear Vision
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A6A29A]">
              Rooted in the golden lotus, radiant stillness, and community grace shown in the Short,
              each pillar turns contemplation into daily life.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {TEACHING_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E0E13] transition-colors duration-200 hover:border-[#D9A441]/40"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#121218]">
                  <ResilientImage
                    src={pillar.image}
                    alt={pillar.title}
                    className="h-full w-full object-cover object-[50%_24%] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0E13] via-transparent to-transparent"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#A6A29A]">
                      <span className="font-mono tabular-nums text-[#D9A441]">
                        {pillar.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{pillar.discipline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pillar.duration}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-medium text-[#F4F1EA] sm:text-[1.7rem]">
                      {pillar.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#B8B4AC]">
                      {pillar.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedTeaching(pillar)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D9A441] transition-colors hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <span>Read Full Discourse</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Media-First Bento Archive — Strictly Frames & Playback from the Attached Short */}
      <section
        id="films"
        className="border-b border-white/[0.08] bg-[#0A0A0E] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
                Short Visual Archive · Exclusively from bcjvRNoHfKM
              </p>
              <h2
                className="mt-2 font-display text-3xl font-medium text-[#F4F1EA] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Teaching Short &amp; Captured Frames
              </h2>
            </div>

            <a
              href={SOURCE_YOUTUBE.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#D9A441] transition-colors hover:text-[#F4F1EA] whitespace-nowrap"
            >
              <span>Open Attached YouTube Short</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {FILM_ARCHIVE.map((item) => {
              const isFeatured = Boolean(item.featured);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenFilmModal(item)}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111116] text-left transition-colors duration-200 hover:border-[#D9A441]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A441] cursor-pointer ${
                    isFeatured
                      ? 'md:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[380px] lg:min-h-[460px]'
                      : 'min-h-[240px]'
                  }`}
                >
                  <div className="relative h-full w-full flex-1 overflow-hidden">
                    <ResilientImage
                      src={item.thumbnail}
                      alt={item.title}
                      label={item.title}
                      className="h-full w-full object-cover object-[50%_24%] transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/92 via-[#070709]/30 to-transparent"
                    />

                    <div className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#070709]/70 text-[#F4F1EA] transition-colors duration-200 group-hover:border-[#D9A441] group-hover:bg-[#D9A441] group-hover:text-[#070709]">
                      <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7C2B8]">
                        <span>{item.format}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#D9A441]">
                          {item.duration}
                        </span>
                      </div>

                      <h3
                        className={`mt-2 font-display font-medium text-[#F4F1EA] ${
                          isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl'
                        }`}
                      >
                        {item.title}
                      </h3>

                      {isFeatured && (
                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#D8D4CC]">
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Teaching Discourse Reader Modal */}
      {selectedTeaching && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teaching-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
          onClick={() => setSelectedTeaching(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0E0E13]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <ResilientImage
                src={selectedTeaching.image}
                alt={selectedTeaching.title}
                className="h-full w-full object-cover object-[50%_24%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E13] via-transparent to-black/30" />
              <button
                type="button"
                onClick={() => setSelectedTeaching(null)}
                aria-label="Close discourse"
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#070709]/80 text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs text-[#A6A29A]">
                <span className="font-mono tabular-nums text-[#D9A441]">
                  Pillar {selectedTeaching.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedTeaching.discipline}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedTeaching.duration}</span>
              </div>

              <h3
                id="teaching-modal-title"
                className="mt-2 font-display text-3xl font-medium text-[#F4F1EA]"
              >
                {selectedTeaching.title}
              </h3>

              <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-[#D8D4CC]">
                {selectedTeaching.fullTeaching.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-[#D9A441]/25 bg-[#15130E] p-5">
                <p className="text-xs font-medium tracking-[0.12em] text-[#D9A441]">
                  Daily Practice
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F1EA]">
                  {selectedTeaching.dailyPractice}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
