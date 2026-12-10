import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GURU_QUOTES } from '../data/guruContent';
import { ResilientImage } from './ResilientImage';
import { VfxCanvasOverlay } from './VfxCanvasOverlay';

export function AnimatedQuotesStage() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const quote = GURU_QUOTES[index];
  const words = quote.text.split(' ');

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % GURU_QUOTES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [playing]);

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + GURU_QUOTES.length) % GURU_QUOTES.length);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % GURU_QUOTES.length);
  };

  return (
    <section
      id="quotes"
      className="relative border-b border-white/[0.08] bg-[#0A0A0E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
              Living Reflections · Animated Typography
            </p>
            <h2
              className="mt-2 font-display text-3xl font-medium text-[#F4F1EA] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Words of Guru Rahesh
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#121218] px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441]/60 cursor-pointer whitespace-nowrap"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#D9A441]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#D9A441]" aria-hidden="true" />
                  <span>Auto Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous quote"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#121218] text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next quote"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#121218] text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Full-Width Cinema Quote Stage */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070709] min-h-[420px] lg:min-h-[470px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={quote.id + '-bg'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.42 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ResilientImage
                src={quote.backdrop}
                alt={quote.discourse}
                className="h-full w-full object-cover object-[50%_24%] animate-ken-burns-pan"
              />
            </motion.div>
          </AnimatePresence>

          {/* VFX Golden Light Embers & Volumetric Sweep */}
          <VfxCanvasOverlay intensity="cinematic" tone={quote.vfxTone} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/95 via-[#070709]/65 to-[#070709]/55"
          />

          <div className="relative z-10 flex min-h-[420px] flex-col justify-between p-8 sm:p-12 lg:min-h-[470px] lg:p-16">
            {/* Quiet Unboxed Top Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#C7C2B8]">
              <span>{quote.context}</span>
              <span className="font-mono tabular-nums text-[#D9A441]">
                {quote.number} / 0{GURU_QUOTES.length}
              </span>
            </div>

            {/* Word-by-word Kinetic Quote Animation */}
            <div className="my-8 max-w-4xl">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={quote.id}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: { staggerChildren: 0.032, delayChildren: 0.06 },
                    },
                    exit: {
                      opacity: 0,
                      transition: { duration: 0.25 },
                    },
                  }}
                  className="font-display text-[clamp(1.85rem,3.3vw,3.15rem)] font-medium leading-[1.22] text-[#F4F1EA]"
                  style={{ textWrap: 'balance' }}
                >
                  <span className="text-[#D9A441]">“</span>
                  {words.map((word, wIdx) => (
                    <motion.span
                      key={`${quote.id}-${wIdx}`}
                      variants={{
                        hidden: { opacity: 0, y: 14 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                        },
                      }}
                      className="mr-[0.26em] inline-block"
                    >
                      {word}
                    </motion.span>
                  ))}
                  <span className="text-[#D9A441]">”</span>
                </motion.blockquote>
              </AnimatePresence>

              <p className="mt-6 text-sm text-[#B8B4AC]">
                Guru Rahesh <span aria-hidden="true">·</span> {quote.discourse}
              </p>
            </div>

            {/* Direct Numbered Quote Navigation */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
              {GURU_QUOTES.map((item, idx) => {
                const active = idx === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    className={`rounded-md px-3 py-1.5 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D9A441] font-medium text-[#070709]'
                        : 'bg-white/[0.04] text-[#A6A29A] hover:bg-white/[0.1] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {item.number}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
