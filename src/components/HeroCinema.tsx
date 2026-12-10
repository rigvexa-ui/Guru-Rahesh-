import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ExternalLink,
  Compass,
  Focus,
  RotateCcw,
} from 'lucide-react';
import {
  HERO_METRICS,
  HERO_SCENE_MARKERS,
  SHORTS_FRAMES,
  SOURCE_YOUTUBE,
} from '../data/guruContent';
import { ResilientImage } from './ResilientImage';
import { VfxCanvasOverlay } from './VfxCanvasOverlay';

interface HeroCinemaProps {
  onOpenCinemaLightbox: (startSeconds?: number) => void;
  onJumpToVr: () => void;
  onOpenReserve: () => void;
}

const BLESSING_LINES = [
  'May quiet clarity illuminate your path and dissolve every shadow of fear.',
  'Walk in stillness; the golden light of compassion goes before your footsteps.',
  'Release the veil of blindness and recognize the same sacred breath in all.',
];

export function HeroCinema({
  onOpenCinemaLightbox,
  onJumpToVr,
  onOpenReserve,
}: HeroCinemaProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [faceFocusZoom, setFaceFocusZoom] = useState(false);
  const [blessingLineIdx, setBlessingLineIdx] = useState(0);

  const activeScene = HERO_SCENE_MARKERS[activeSceneIndex];

  // Gently cycle animated blessing subtitle lines beneath the big video
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBlessingLineIdx((prev) => (prev + 1) % BLESSING_LINES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const sendPlayerCommand = (func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args,
      }),
      '*',
    );
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      sendPlayerCommand('pauseVideo');
      setIsPlaying(false);
    } else {
      sendPlayerCommand('playVideo');
      setIsPlaying(true);
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      sendPlayerCommand('unMute');
      sendPlayerCommand('setVolume', [100]);
      setIsMuted(false);
    } else {
      sendPlayerCommand('mute');
      setIsMuted(true);
    }
  };

  const handleSelectScene = (idx: number) => {
    setActiveSceneIndex(idx);
    const scene = HERO_SCENE_MARKERS[idx];
    sendPlayerCommand('seekTo', [scene.startSeconds, true]);
    sendPlayerCommand('playVideo');
    setIsPlaying(true);
  };

  const handleReplayBlessing = () => {
    setActiveSceneIndex(0);
    sendPlayerCommand('seekTo', [HERO_SCENE_MARKERS[0].startSeconds, true]);
    sendPlayerCommand('playVideo');
    setIsPlaying(true);
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-white/[0.08] bg-[#070709] pt-20 pb-14 lg:pt-22 lg:pb-16"
    >
      {/* Subtle golden VFX atmosphere across hero canvas */}
      <VfxCanvasOverlay intensity="subtle" tone="amber" className="opacity-65" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        {/* BIG Full-Width 16:9 Animated Video Stage of Guru Rahesh's Blessings (Only from the Short) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative aspect-video w-full max-h-[78vh] overflow-hidden rounded-2xl border border-[#D9A441]/25 bg-[#09090D]"
        >
          {/* Immediate Short Blessing Backdrop so Guru's face is visible from frame 0 */}
          <ResilientImage
            src={SHORTS_FRAMES.villageBlessing}
            alt="Guru Rahesh Blessing from YouTube Short"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_22%] animate-ken-burns"
          />

          {/* Live Autoplaying YouTube Short in 16:9 Aspect Ratio — Face Always Framed */}
          <div
            className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-out origin-[50%_24%] ${
              faceFocusZoom ? 'scale-[1.62] translate-y-[4%]' : 'scale-100'
            }`}
          >
            <iframe
              ref={iframeRef}
              src={SOURCE_YOUTUBE.heroAutoplayEmbedUrl}
              title="Guru Rahesh Blessings — Teaching Short in 16:9"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          {/* Cinematic Golden Blessing VFX Overlay (light sweep + rising golden embers, never blocks face) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-[#D9A441]/15 to-transparent animate-light-sweep"
          />
          <VfxCanvasOverlay intensity="cinematic" tone="amber" className="opacity-75" />

          {/* Measured bottom-only scrim so upper 72% (face, halo, blessing palm) stays 100% clear */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070709]/95 via-[#070709]/60 to-transparent"
          />

          {/* Top-Left Minimal Static Caption */}
          <div className="pointer-events-none absolute top-4 left-5 z-20 hidden sm:flex items-center gap-2 text-xs text-[#F4F1EA]/90">
            <span className="rounded-md bg-[#070709]/78 border border-white/12 px-3 py-1.5">
              Guru Rahesh · Blessings &amp; Teachings Short · 16:9
            </span>
          </div>

          {/* Bottom Cinema Overlay: Headline, Animated Blessing Subtitle & Player Controls */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end gap-4 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
                {activeScene.subtitle} · {activeScene.timestamp}
              </p>
              <h1
                className="mt-1.5 font-display text-[clamp(1.9rem,3.6vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#F4F1EA]"
                style={{ textWrap: 'balance' }}
              >
                Blessings of Inner Light &amp; Clear Sight
              </h1>

              {/* Animated Blessing Subtitle Line */}
              <div className="mt-2 min-h-[28px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={blessingLineIdx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-lg italic text-[#E7E2D8] sm:text-xl"
                  >
                    “{BLESSING_LINES[blessingLineIdx]}”
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Clean Single-Line Video Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#070709]/85 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#070709]/85 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#D9A441]" aria-hidden="true" />
                    <span>Unmute</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#D9A441]" aria-hidden="true" />
                    <span>Sound On</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplayBlessing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#070709]/85 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay Blessing</span>
              </button>

              <button
                type="button"
                onClick={() => setFaceFocusZoom((z) => !z)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  faceFocusZoom
                    ? 'border-[#D9A441] bg-[#D9A441] text-[#070709]'
                    : 'border-white/15 bg-[#070709]/85 text-[#F4F1EA] hover:border-[#D9A441]'
                }`}
              >
                <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{faceFocusZoom ? 'Full 16:9' : 'Face Close-Up'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenCinemaLightbox(activeScene.startSeconds)}
                aria-label="Open fullscreen blessing video"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#070709]/85 text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Below-Video Controls Row: Short Scene Selector + Primary Navigation CTAs */}
        <div className="mt-5 grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
          {/* 3 Scene Jump Tabs Extracted Directly from the Short */}
          <div
            role="tablist"
            aria-label="Blessing and teaching moments from the Short"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-8"
          >
            {HERO_SCENE_MARKERS.map((scene, idx) => {
              const isActive = idx === activeSceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectScene(idx)}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'border-[#D9A441]/65 bg-[#141319] text-[#F4F1EA]'
                      : 'border-white/[0.08] bg-[#0D0D11] text-[#A6A29A] hover:border-white/20 hover:text-[#F4F1EA]'
                  }`}
                >
                  <div className="h-10 w-16 shrink-0 overflow-hidden rounded-md border border-white/10 bg-[#070709]">
                    <ResilientImage
                      src={scene.image}
                      alt={scene.title}
                      className="h-full w-full object-cover object-[50%_22%]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{scene.title}</p>
                    <p className="font-mono text-[11px] tabular-nums text-[#D9A441]">
                      {scene.timestamp}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary Actions beside Scene Tabs */}
          <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={onJumpToVr}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D9A441] px-4 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5B55A] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Enter VR Sanctuary
            </button>

            <button
              type="button"
              onClick={onOpenReserve}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441]/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              View Schedule
            </button>

            <a
              href={SOURCE_YOUTUBE.shortUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open original YouTube Short"
              className="inline-flex items-center gap-1 text-xs text-[#A6A29A] transition-colors hover:text-[#D9A441] whitespace-nowrap"
            >
              <span>Short</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Full-Width Proof & Reach Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-4">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-1">
              <p className="font-display text-3xl font-medium tabular-nums text-[#F4F1EA] sm:text-4xl">
                {metric.value}
              </p>
              <p className="text-xs text-[#A6A29A]">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
