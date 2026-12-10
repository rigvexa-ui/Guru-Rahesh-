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
  RotateCcw,
} from 'lucide-react';
import {
  HERO_METRICS,
  HERO_SCENE_MARKERS,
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
  const [blessingLineIdx, setBlessingLineIdx] = useState(0);

  const activeScene = HERO_SCENE_MARKERS[activeSceneIndex];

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
    <section id="hero" className="relative border-b border-white/[0.08] bg-[#070709]">
      {/* Full-Screen Edge-to-Edge Zoomed Blessing Short Video Stage */}
      <div className="short-cover-stage relative h-[100svh] min-h-[580px] w-full overflow-hidden bg-[#070709]">
        {/* Immediate full-bleed Short poster while YouTube stream boots */}
        <ResilientImage
          src={activeScene.image}
          alt="Guru Rahesh Blessing Short"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_28%] animate-ken-burns"
        />

        {/* Zoomed Live YouTube Short stretched full-screen edge-to-edge, anchored strictly to keep Guru Rahesh's face centered */}
        <iframe
          ref={iframeRef}
          src={SOURCE_YOUTUBE.heroAutoplayEmbedUrl}
          title="Guru Rahesh Blessings — Full-Screen Short"
          className="short-cover-iframe pointer-events-none border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />

        {/* Subtle golden blessing VFX embers & volumetric light sweep over the full-screen cinema */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2/5 bg-gradient-to-r from-transparent via-[#D9A441]/14 to-transparent animate-light-sweep"
        />
        <VfxCanvasOverlay intensity="cinematic" tone="amber" className="z-10 opacity-70" />

        {/* Subtle top gradient so the fixed navigation header reads crisply */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#070709]/85 via-[#070709]/35 to-transparent"
        />

        {/* Measured bottom contrast scrim leaving Guru Rahesh's face completely clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-transparent"
        />

        {/* Full-Screen Bottom Cinema Overlay: Headline, Animated Blessing & Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1380px] px-6 pb-8 sm:pb-10 lg:px-10">
          <div className="flex flex-col justify-end gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
                {activeScene.subtitle} · {activeScene.timestamp}
              </p>
              <h1
                className="mt-2 font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.04] tracking-[-0.015em] text-[#F4F1EA]"
                style={{ textWrap: 'balance' }}
              >
                Blessings of Inner Light &amp; Clear Sight
              </h1>

              {/* Animated Blessing Subtitle */}
              <div className="mt-2.5 min-h-[30px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={blessingLineIdx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-lg italic text-[#EAE5DC] sm:text-2xl"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#070709]/80 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#070709]/80 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#070709]/80 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay Blessing</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenCinemaLightbox(activeScene.startSeconds)}
                aria-label="Open cinema lightbox"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-[#070709]/80 text-[#F4F1EA] transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Below-the-Fold Scene Selector, Primary Actions & Proof Strip */}
      <div className="mx-auto max-w-[1380px] px-6 py-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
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
                      className="h-full w-full object-cover object-[50%_24%]"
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
        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-4">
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
