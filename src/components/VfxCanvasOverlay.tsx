import { useEffect, useRef } from 'react';

interface VfxCanvasOverlayProps {
  intensity?: 'subtle' | 'cinematic';
  tone?: 'amber' | 'dawn' | 'ember';
  className?: string;
}

interface Ember {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
}

const TONE_RGB: Record<'amber' | 'dawn' | 'ember', [number, number, number]> = {
  amber: [217, 164, 65],
  dawn: [236, 198, 128],
  ember: [224, 132, 62],
};

export function VfxCanvasOverlay({
  intensity = 'cinematic',
  tone = 'amber',
  className = '',
}: VfxCanvasOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toneRef = useRef(tone);
  toneRef.current = tone;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let visible = true;
    const pointer = { x: 0.5, y: 0.4, active: false };

    const count = intensity === 'cinematic' ? 46 : 24;
    const embers: Ember[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (embers.length === 0) {
        for (let i = 0; i < count; i++) {
          embers.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.7 + Math.random() * 1.9,
            vx: (Math.random() - 0.5) * 0.18,
            vy: -(0.12 + Math.random() * 0.34),
            alpha: 0.14 + Math.random() * 0.52,
            phase: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random() * 0.016,
          });
        }
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.x = (e.clientX - rect.left) / Math.max(1, rect.width);
        pointer.y = (e.clientY - rect.top) / Math.max(1, rect.height);
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let t = 0;
    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!visible) return;
      t += 0.012;

      const [r, g, b] = TONE_RGB[toneRef.current];
      ctx.clearRect(0, 0, width, height);

      // Subtle volumetric light shafts descending diagonally
      ctx.save();
      const beamCount = intensity === 'cinematic' ? 3 : 2;
      for (let i = 0; i < beamCount; i++) {
        const bx = width * (0.22 + i * 0.3) + Math.sin(t * 0.45 + i * 1.9) * 28;
        const grad = ctx.createLinearGradient(bx, 0, bx - width * 0.18, height);
        const peak = intensity === 'cinematic' ? 0.075 : 0.045;
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${peak})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${peak * 0.35})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - 55, 0);
        ctx.lineTo(bx + 75, 0);
        ctx.lineTo(bx - width * 0.12 + 120, height);
        ctx.lineTo(bx - width * 0.12 - 90, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Gentle pointer-reactive golden lamp glow
      if (pointer.active) {
        const px = pointer.x * width;
        const py = pointer.y * height;
        const rad = Math.min(width, height) * 0.42;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, rad);
        glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.085)`);
        glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Floating golden incense dust & prana embers
      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        p.phase += p.speed;
        p.x += p.vx + Math.sin(p.phase) * 0.14;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const flicker = 0.55 + 0.45 * Math.sin(p.phase * 1.7);
        const a = p.alpha * flicker;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        ctx.fill();

        if (p.r > 1.6) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a * 0.16})`;
          ctx.fill();
        }
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
