import React, { useEffect, useRef } from 'react';
import { GameScreen } from '../types/game';

interface MagicAuraCanvasProps {
  screen: GameScreen;
  activeLevelId: number;
}

type RgbColor = [number, number, number];

interface AuraParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  vx: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  twinkleFreq: number;
  phase: number;
  slotIndex: number;
  kind: 'orb' | 'sparkle';
  r: number;
  g: number;
  b: number;
}

const THEME_PALETTES: Record<'ambient' | 'level1' | 'level2' | 'level3', RgbColor[]> = {
  ambient: [
    [252, 211, 77], // Starlight gold
    [196, 181, 253], // Astral lavender
    [147, 197, 253], // Midnight sky blue
    [254, 243, 199], // Warm moonlight
  ],
  level1: [
    [251, 191, 36], // Royal palace gold
    [245, 158, 11], // Warm amber lantern
    [254, 240, 138], // Golden dust
    [125, 211, 252], // Night sky starlight
  ],
  level2: [
    [192, 132, 252], // Mystic amethyst
    [168, 85, 247], // Arcane violet rune
    [233, 213, 255], // Soft rune glow
    [252, 211, 77], // Ancient scroll gold
  ],
  level3: [
    [52, 211, 153], // Bioluminescent emerald
    [167, 243, 208], // Fairy mint shimmer
    [103, 232, 249], // Forest cyan dew
    [253, 230, 138], // Butterfly firefly gold
  ],
};

function resolvePaletteKey(
  screen: GameScreen,
  activeLevelId: number
): 'ambient' | 'level1' | 'level2' | 'level3' {
  if (screen !== 'PLAYING') return 'ambient';
  if (activeLevelId === 1) return 'level1';
  if (activeLevelId === 2) return 'level2';
  if (activeLevelId === 3) return 'level3';
  return 'ambient';
}

export const MagicAuraCanvas: React.FC<MagicAuraCanvasProps> = ({
  screen,
  activeLevelId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetPaletteRef = useRef<RgbColor[]>(
    THEME_PALETTES[resolvePaletteKey(screen, activeLevelId)]
  );

  useEffect(() => {
    targetPaletteRef.current =
      THEME_PALETTES[resolvePaletteKey(screen, activeLevelId)];
  }, [screen, activeLevelId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createParticle = (
      spawnHeight: number,
      randomY: boolean,
      palette: RgbColor[]
    ): AuraParticle => {
      const slotIndex = Math.floor(Math.random() * palette.length);
      const baseColor = palette[slotIndex];
      const kind: 'orb' | 'sparkle' = Math.random() < 0.34 ? 'sparkle' : 'orb';
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * spawnHeight : spawnHeight + 16 + Math.random() * 40,
        radius: kind === 'sparkle' ? 2.2 + Math.random() * 2.6 : 1.8 + Math.random() * 4.2,
        baseAlpha: kind === 'sparkle' ? 0.32 + Math.random() * 0.32 : 0.16 + Math.random() * 0.24,
        vx: (Math.random() - 0.5) * 8,
        vy: -(10 + Math.random() * 18),
        swayAmp: 8 + Math.random() * 18,
        swayFreq: 0.35 + Math.random() * 0.65,
        twinkleFreq: 1.1 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
        slotIndex,
        kind,
        r: baseColor[0],
        g: baseColor[1],
        b: baseColor[2],
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetCount = Math.min(52, Math.max(24, Math.round(width / 30)));
    const initialPalette = targetPaletteRef.current;
    const particles: AuraParticle[] = Array.from({ length: targetCount }, () =>
      createParticle(height, true, initialPalette)
    );

    const handleResize = () => {
      resize();
      const desired = Math.min(52, Math.max(24, Math.round(width / 30)));
      while (particles.length < desired) {
        particles.push(createParticle(height, true, targetPaletteRef.current));
      }
      if (particles.length > desired) {
        particles.length = desired;
      }
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      rafId = window.requestAnimationFrame(drawFrame);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsedSec = now / 1000;
      const palette = targetPaletteRef.current;
      const colorLerp = Math.min(1, dt * 2.2);

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const targetColor = palette[p.slotIndex % palette.length];

        // Transisi warna halus ketika pemain berpindah tema level
        p.r += (targetColor[0] - p.r) * colorLerp;
        p.g += (targetColor[1] - p.g) * colorLerp;
        p.b += (targetColor[2] - p.b) * colorLerp;

        p.y += p.vy * dt;
        p.x +=
          p.vx * dt +
          Math.cos(elapsedSec * p.swayFreq + p.phase) * p.swayAmp * dt;

        // Bungkus ulang partikel saat melampaui tepi atas atau samping layar
        if (p.y < -30) {
          p.y = height + 20 + Math.random() * 25;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        const twinkle =
          0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsedSec * p.twinkleFreq + p.phase));
        const alpha = p.baseAlpha * twinkle;
        const rr = Math.round(p.r);
        const gg = Math.round(p.g);
        const bb = Math.round(p.b);

        // Halo pendar lembut di sekitar partikel
        const haloRadius = p.radius * (p.kind === 'sparkle' ? 4.2 : 3.4);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloRadius);
        grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, ${alpha})`);
        grad.addColorStop(0.45, `rgba(${rr}, ${gg}, ${bb}, ${alpha * 0.42})`);
        grad.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        if (p.kind === 'sparkle') {
          // Kilau bintang 4-ujung kecil di pusat partikel
          const arm = p.radius * (1.55 + 0.35 * twinkle);
          const inner = arm * 0.24;
          ctx.fillStyle = `rgba(255, 252, 240, ${Math.min(0.9, alpha * 1.45)})`;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const angle = (k * Math.PI) / 4;
            const rad = k % 2 === 0 ? arm : inner;
            const px = p.x + Math.cos(angle) * rad;
            const py = p.y + Math.sin(angle) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35]"
    />
  );
};
