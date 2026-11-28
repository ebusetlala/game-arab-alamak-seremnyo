import React, { useEffect, useRef } from 'react';
import { playSfx } from '../utils/audio';

export interface LevelTransitionData {
  key: number;
  levelNumber?: number;
  eyebrowLabel?: string;
  title: string;
  arabicTitle: string;
  durationMs?: number;
}

interface LevelTransitionOverlayProps {
  transition: LevelTransitionData | null;
  soundEnabled?: boolean;
}

interface MagicParticle {
  kind: 'dust' | 'spark' | 'meteor';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  rotation: number;
  rotationSpeed: number;
  tailLength: number;
}

const PALETTE = [
  '#FDE68A', // Gold light
  '#FBBF24', // Warm gold
  '#F59E0B', // Amber
  '#D8B4FE', // Soft purple
  '#C084FC', // Magic violet
  '#F0ABFC', // Fuchsia sparkle
  '#E0F2FE', // Starlight blue-white
];

function createRandomParticle(
  width: number,
  height: number,
  kind: MagicParticle['kind']
): MagicParticle {
  const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];

  if (kind === 'meteor') {
    const startX = width * (0.35 + Math.random() * 0.75);
    const startY = -20 + Math.random() * height * 0.45;
    const speed = 7 + Math.random() * 6;
    return {
      kind,
      x: startX,
      y: startY,
      vx: -speed * 1.15,
      vy: speed * 0.65,
      size: 1.8 + Math.random() * 1.4,
      color,
      alpha: 0.75 + Math.random() * 0.25,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.08,
      rotation: 0,
      rotationSpeed: 0,
      tailLength: 70 + Math.random() * 90,
    };
  }

  // Bias slight radial swirl away from center + upward float for magical stardust feel
  const x = Math.random() * width;
  const y = Math.random() * height;
  const dx = x - width * 0.5;
  const dy = y - height * 0.5;
  const dist = Math.max(40, Math.hypot(dx, dy));

  return {
    kind,
    x,
    y,
    vx: (dx / dist) * (0.25 + Math.random() * 0.65) + (Math.random() - 0.5) * 0.45,
    vy: (dy / dist) * (0.18 + Math.random() * 0.45) - (0.35 + Math.random() * 0.85),
    size: kind === 'spark' ? 4 + Math.random() * 5 : 1.4 + Math.random() * 3.2,
    color,
    alpha: 0.45 + Math.random() * 0.55,
    twinklePhase: Math.random() * Math.PI * 2,
    twinkleSpeed: 0.06 + Math.random() * 0.1,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.06,
    tailLength: 0,
  };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  const inner = radius * 0.32;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const LevelTransitionOverlay: React.FC<LevelTransitionOverlayProps> = ({
  transition,
  soundEnabled = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastPlayedKeyRef = useRef<number | null>(null);

  useEffect(() => {
    if (!transition) return;
    if (soundEnabled && lastPlayedKeyRef.current !== transition.key) {
      lastPlayedKeyRef.current = transition.key;
      playSfx('magicTransition', true);
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles: MagicParticle[] = [
      ...Array.from({ length: 72 }, () => createRandomParticle(width, height, 'dust')),
      ...Array.from({ length: 24 }, () => createRandomParticle(width, height, 'spark')),
      ...Array.from({ length: 6 }, () => createRandomParticle(width, height, 'meteor')),
    ];

    const startTime = performance.now();
    const totalDuration = transition.durationMs ?? 980;
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / totalDuration);

      // Envelope opacity selaras dengan fade-in dan fade-out transisi layar
      let envelopeAlpha = 1;
      if (progress < 0.25) {
        envelopeAlpha = progress / 0.25;
      } else if (progress > 0.72) {
        envelopeAlpha = Math.max(0, (1 - progress) / 0.28);
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;
          p.rotation += p.rotationSpeed;

          if (p.kind === 'meteor' && (p.x < -120 || p.y > height + 120)) {
            particles[i] = createRandomParticle(width, height, 'meteor');
            continue;
          }
          if (p.kind !== 'meteor') {
            if (p.y < -20) p.y = height + 20;
            if (p.y > height + 20) p.y = -20;
            if (p.x < -20) p.x = width + 20;
            if (p.x > width + 20) p.x = -20;
          }
        }

        const twinkle = 0.55 + 0.45 * Math.sin(p.twinklePhase);
        const alpha = Math.max(0, Math.min(1, p.alpha * twinkle * envelopeAlpha));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.kind === 'spark' ? 14 : 10;

        if (p.kind === 'meteor') {
          const norm = Math.hypot(p.vx, p.vy) || 1;
          const tailX = p.x - (p.vx / norm) * p.tailLength;
          const tailY = p.y - (p.vy / norm) * p.tailLength;
          const grad = ctx.createLinearGradient(p.x, p.y, tailX, tailY);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.25, p.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          drawFourPointStar(ctx, p.x, p.y, p.size, p.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (!prefersReducedMotion && elapsed < totalDuration) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReducedMotion) {
      renderFrame(startTime + totalDuration * 0.5);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [transition]);

  if (!transition) return null;

  return (
    <div
      key={transition.key}
      aria-hidden="true"
      className="animate-transition-veil pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,_#25154D_0%,_#0B112B_52%,_#050816_100%)]"
    >
      {/* Lapisan cahaya magis emas & ungu lembut */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.18)_0%,_rgba(147,51,234,0.14)_40%,_transparent_72%)]" />

      {/* Elemen Canvas acak pembangkit Debu Bintang & Partikel Sihir saat fade-in / fade-out */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0" />

      {/* Kartu Judul Dunia saat puncak fade */}
      <div className="relative z-10 px-6 text-center">
        <div className="text-xs font-semibold tracking-widest text-amber-300 uppercase">
          {transition.eyebrowLabel || `Memasuki Dunia ${transition.levelNumber ?? 1}`}
        </div>
        <div
          lang="ar"
          dir="rtl"
          className="font-arabic mt-2 text-2xl font-bold text-amber-100 drop-shadow-[0_2px_12px_rgba(245,158,11,0.45)] sm:text-3xl"
        >
          {transition.arabicTitle}
        </div>
        <div className="font-display mt-1 text-2xl font-bold text-white sm:text-4xl">
          {transition.title}
        </div>
      </div>
    </div>
  );
};
