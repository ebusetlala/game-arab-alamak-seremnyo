import React, { useEffect, useRef } from 'react';

interface ExplosiveCelebrationProps {
  active: boolean;
  stars: 1 | 2 | 3;
  bonusCoins: number;
  levelTitle: string;
}

interface GoldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  rotationSpeed: number;
  twinklePhase: number;
  twinkleSpeed: number;
  kind: 'star5' | 'star4' | 'orb' | 'ribbon';
  color: string;
  emitsSparkle?: boolean;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  color: string;
}

interface StarEmitter {
  xRatio: number;
  yRatio: number;
  angleMin: number;
  angleMax: number;
  speedMin: number;
  speedMax: number;
  ratePerSec: number;
  accumulator: number;
  activeUntilMs: number;
}

interface FloatingMabroukItem {
  baseX: number;
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  text: string;
  subText?: string;
  alpha: number;
  scale: number;
  targetScale: number;
  delayMs: number;
  lifeMs: number;
  maxLifeMs: number;
  fontSize: number;
  isArabic?: boolean;
  color: string;
  isHero?: boolean;
}

const GOLD_PALETTE = [
  '#FFFBEB',
  '#FEF3C7',
  '#FDE68A',
  '#FCD34D',
  '#FBBF24',
  '#F59E0B',
  '#D97706',
];

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.shadowColor = '#FBBF24';
  ctx.shadowBlur = size * 1.5;

  ctx.beginPath();
  const outer = size;
  const inner = size * 0.44;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Sorotan emas terang di inti bintang untuk efek faset
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.shadowColor = '#FCD34D';
  ctx.shadowBlur = size * 1.3;
  ctx.beginPath();
  const outer = size;
  const inner = size * 0.32;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outer : inner;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFloatingLabel(
  ctx: CanvasRenderingContext2D,
  item: FloatingMabroukItem
) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ctx.scale(item.scale, item.scale);
  ctx.globalAlpha = Math.max(0, Math.min(1, item.alpha));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = item.isArabic
    ? `700 ${item.fontSize}px Amiri, "Noto Naskh Arabic", serif`
    : `800 ${item.fontSize}px Cinzel, "Plus Jakarta Sans", sans-serif`;

  ctx.shadowColor = 'rgba(245, 158, 11, 0.9)';
  ctx.shadowBlur = item.isHero ? 24 : 16;
  ctx.lineWidth = item.isHero ? 6 : 4.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(7, 11, 30, 0.94)';
  ctx.strokeText(item.text, 0, 0);

  if (item.isHero) {
    const grad = ctx.createLinearGradient(0, -item.fontSize * 0.6, 0, item.fontSize * 0.6);
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.5, '#FDE68A');
    grad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = item.color;
  }
  ctx.fillText(item.text, 0, 0);

  if (item.subText) {
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3.5;
    ctx.font = item.isHero
      ? '700 15px "Plus Jakarta Sans", sans-serif'
      : '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.strokeStyle = 'rgba(7, 11, 30, 0.92)';
    ctx.strokeText(item.subText, 0, item.fontSize * 0.78);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillText(item.subText, 0, item.fontSize * 0.78);
  }

  ctx.restore();
}

export const ExplosiveCelebration: React.FC<ExplosiveCelebrationProps> = ({
  active,
  stars,
  bonusCoins,
  levelTitle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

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

    // Mode aksesibilitas: gambar satu frame statis bintang emas + 'Mabrouk!' tanpa animasi bergerak
    if (prefersReduced) {
      const staticStars = [
        { x: width * 0.14, y: height * 0.16, size: 14 },
        { x: width * 0.24, y: height * 0.24, size: 10 },
        { x: width * 0.76, y: height * 0.24, size: 10 },
        { x: width * 0.86, y: height * 0.16, size: 14 },
      ];
      staticStars.forEach((s) => {
        ctx.save();
        ctx.translate(s.x, s.y);
        drawFivePointStar(ctx, s.size, '#FCD34D', 0.9);
        ctx.restore();
      });
      drawFloatingLabel(ctx, {
        baseX: width * 0.5,
        x: width * 0.5,
        y: Math.max(58, height * 0.1),
        vy: 0,
        swayAmp: 0,
        swayFreq: 0,
        phase: 0,
        rotation: 0,
        text: 'Mabrouk! · مَبْرُوك!',
        subText: `${levelTitle} Ditaklukkan!`,
        alpha: 1,
        scale: 1,
        targetScale: 1,
        delayMs: 0,
        lifeMs: 500,
        maxLifeMs: 1000,
        fontSize: width < 640 ? 26 : 36,
        color: '#FDE68A',
        isHero: true,
      });
      return () => {
        ctx.clearRect(0, 0, width, height);
      };
    }

    window.addEventListener('resize', resize);

    const MAX_PARTICLES = 280;
    const particles: GoldParticle[] = [];
    const shockwaves: ShockwaveRing[] = [];

    const spawnShockwave = (x: number, y: number, maxRadius: number, color = '#FBBF24') => {
      shockwaves.push({
        x,
        y,
        radius: 12,
        maxRadius,
        alpha: 0.85,
        lineWidth: 4,
        color,
      });
    };

    const spawnBurst = (
      originX: number,
      originY: number,
      count: number,
      speedMin: number,
      speedMax: number,
      angleMin = 0,
      angleMax = Math.PI * 2,
      withShockwave = false
    ) => {
      if (withShockwave) {
        spawnShockwave(originX, originY, Math.min(width, height) * 0.34);
      }

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        const angle = angleMin + Math.random() * (angleMax - angleMin);
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        const roll = Math.random();
        const kind: GoldParticle['kind'] =
          roll < 0.44
            ? 'star5'
            : roll < 0.72
            ? 'star4'
            : roll < 0.9
            ? 'orb'
            : 'ribbon';

        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size:
            kind === 'star5'
              ? 6 + Math.random() * 8
              : kind === 'star4'
              ? 4.5 + Math.random() * 6.5
              : 3 + Math.random() * 4.5,
          alpha: 0.96,
          decay: 0.0065 + Math.random() * 0.008,
          gravity: kind === 'orb' ? 0.08 : 0.13 + Math.random() * 0.09,
          drag: 0.978,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.1 + Math.random() * 0.12,
          kind,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          emitsSparkle: kind === 'star5' && Math.random() < 0.3,
        });
      }
    };

    // Emitter bintang emas kontinu di sisi kiri, kanan, dan sudut atas arena
    const emitters: StarEmitter[] = [
      {
        xRatio: 0.09,
        yRatio: 0.88,
        angleMin: -Math.PI * 0.48,
        angleMax: -Math.PI * 0.22,
        speedMin: 8,
        speedMax: 15,
        ratePerSec: stars === 3 ? 18 : 13,
        accumulator: 0,
        activeUntilMs: 7500,
      },
      {
        xRatio: 0.91,
        yRatio: 0.88,
        angleMin: -Math.PI * 0.78,
        angleMax: -Math.PI * 0.52,
        speedMin: 8,
        speedMax: 15,
        ratePerSec: stars === 3 ? 18 : 13,
        accumulator: 0,
        activeUntilMs: 7500,
      },
      {
        xRatio: 0.2,
        yRatio: 0.12,
        angleMin: Math.PI * 0.15,
        angleMax: Math.PI * 0.85,
        speedMin: 1.5,
        speedMax: 4.5,
        ratePerSec: 7,
        accumulator: 0,
        activeUntilMs: 9000,
      },
      {
        xRatio: 0.8,
        yRatio: 0.12,
        angleMin: Math.PI * 0.15,
        angleMax: Math.PI * 0.85,
        speedMin: 1.5,
        speedMax: 4.5,
        ratePerSec: 7,
        accumulator: 0,
        activeUntilMs: 9000,
      },
    ];

    // Gelombang ledakan awal di tengah + meriam diagonal kiri/kanan
    const burstCount = stars === 3 ? 88 : stars === 2 ? 70 : 54;
    spawnBurst(width * 0.5, height * 0.44, burstCount, 4.5, 14.5, 0, Math.PI * 2, true);
    spawnBurst(width * 0.14, height * 0.72, 36, 6.5, 15, -Math.PI * 0.52, -Math.PI * 0.14);
    spawnBurst(width * 0.86, height * 0.72, 36, 6.5, 15, -Math.PI * 0.86, -Math.PI * 0.48);

    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        spawnBurst(width * 0.26, height * 0.28, 42, 3.2, 11.5, 0, Math.PI * 2, true);
        spawnBurst(width * 0.74, height * 0.28, 42, 3.2, 11.5, 0, Math.PI * 2, true);
      }, 420)
    );
    timers.push(
      window.setTimeout(() => {
        spawnBurst(width * 0.5, height * 0.2, 52, 3.8, 12.5, 0, Math.PI * 2, true);
      }, 980)
    );
    timers.push(
      window.setTimeout(() => {
        spawnBurst(width * 0.2, height * 0.42, 34, 3, 10);
        spawnBurst(width * 0.8, height * 0.42, 34, 3, 10);
      }, 1950)
    );

    const isNarrow = width < 768;
    const leftFlankX = isNarrow ? width * 0.26 : Math.max(125, width * 0.16);
    const rightFlankX = isNarrow ? width * 0.74 : Math.min(width - 125, width * 0.84);
    const heroY = Math.max(58, height * 0.11);

    const floatingTexts: FloatingMabroukItem[] = [
      {
        baseX: width * 0.5,
        x: width * 0.5,
        y: heroY,
        vy: -0.24,
        swayAmp: 0,
        swayFreq: 0,
        phase: 0,
        rotation: 0,
        text: 'Mabrouk!',
        subText: `مَبْرُوك! · ${levelTitle} Ditaklukkan!`,
        alpha: 0,
        scale: 0.45,
        targetScale: 1.06,
        delayMs: 30,
        lifeMs: 0,
        maxLifeMs: 4200,
        fontSize: isNarrow ? 30 : 42,
        color: '#FDE68A',
        isHero: true,
      },
      {
        baseX: leftFlankX,
        x: leftFlankX,
        y: isNarrow ? height * 0.84 : height * 0.34,
        vy: -0.62,
        swayAmp: 12,
        swayFreq: 0.004,
        phase: 0.3,
        rotation: -0.05,
        text: 'Mabrouk!',
        subText: `+${bonusCoins} Koin Emas!`,
        alpha: 0,
        scale: 0.55,
        targetScale: 1,
        delayMs: 260,
        lifeMs: 0,
        maxLifeMs: 3100,
        fontSize: isNarrow ? 22 : 28,
        color: '#FCD34D',
      },
      {
        baseX: rightFlankX,
        x: rightFlankX,
        y: isNarrow ? height * 0.84 : height * 0.34,
        vy: -0.58,
        swayAmp: 12,
        swayFreq: 0.0042,
        phase: 1.9,
        rotation: 0.05,
        text: 'مَبْرُوك!',
        subText: stars === 3 ? 'Sempurna · 3 Bintang!' : `${stars} Bintang Diraih!`,
        alpha: 0,
        scale: 0.55,
        targetScale: 1,
        delayMs: 440,
        lifeMs: 0,
        maxLifeMs: 3100,
        fontSize: isNarrow ? 26 : 32,
        isArabic: true,
        color: '#FEF3C7',
      },
    ];

    // Gelombang susulan teks mengambang 'Mabrouk!' agar selebrasi tetap hidup
    const waveConfigs = [
      { delay: 1450, side: 'left' as const, text: 'Mabrouk!', sub: 'Hore! Hebat!' },
      { delay: 2050, side: 'right' as const, text: 'Mabrouk!', sub: 'مَبْرُوك!' },
      { delay: 2900, side: 'left' as const, text: 'Mabrouk!', sub: 'Teruskan!' },
    ];
    waveConfigs.forEach((cfg, idx) => {
      timers.push(
        window.setTimeout(() => {
          const baseX = cfg.side === 'left' ? leftFlankX : rightFlankX;
          floatingTexts.push({
            baseX,
            x: baseX,
            y: isNarrow ? height * 0.82 : height * 0.56,
            vy: -0.68,
            swayAmp: 14,
            swayFreq: 0.0045,
            phase: idx * 1.4,
            rotation: cfg.side === 'left' ? -0.04 : 0.04,
            text: cfg.text,
            subText: cfg.sub,
            alpha: 0,
            scale: 0.5,
            targetScale: 0.96,
            delayMs: 0,
            lifeMs: 0,
            maxLifeMs: 2600,
            fontSize: isNarrow ? 20 : 25,
            color: idx % 2 === 0 ? '#FDE68A' : '#FBBF24',
          });
        }, cfg.delay)
      );
    });

    let rafId = 0;
    let lastTs = performance.now();
    const startTs = lastTs;

    const frame = (now: number) => {
      const dt = Math.min(34, now - lastTs);
      const dtFactor = dt / 16.667;
      lastTs = now;
      const elapsed = now - startTs;

      ctx.clearRect(0, 0, width, height);

      // 1. Jalankan emitter bintang emas kontinu
      let hasActiveEmitter = false;
      for (const emitter of emitters) {
        if (elapsed > emitter.activeUntilMs) continue;
        hasActiveEmitter = true;
        emitter.accumulator += (emitter.ratePerSec * dt) / 1000;
        while (emitter.accumulator >= 1) {
          emitter.accumulator -= 1;
          if (particles.length >= MAX_PARTICLES) break;
          const angle =
            emitter.angleMin + Math.random() * (emitter.angleMax - emitter.angleMin);
          const speed =
            emitter.speedMin + Math.random() * (emitter.speedMax - emitter.speedMin);
          const roll = Math.random();
          const kind: GoldParticle['kind'] =
            roll < 0.55 ? 'star5' : roll < 0.85 ? 'star4' : 'orb';
          particles.push({
            x: width * emitter.xRatio + (Math.random() - 0.5) * 18,
            y: height * emitter.yRatio + (Math.random() - 0.5) * 12,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: kind === 'star5' ? 5.5 + Math.random() * 6 : 3.5 + Math.random() * 4.5,
            alpha: 0.92,
            decay: 0.0075 + Math.random() * 0.007,
            gravity: emitter.yRatio < 0.3 ? 0.05 : 0.14,
            drag: 0.985,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.12,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.12 + Math.random() * 0.1,
            kind,
            color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          });
        }
      }

      // 2. Render & update cincin kejut emas (shockwaves)
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const ring = shockwaves[i];
        ring.radius += (ring.maxRadius - ring.radius) * 0.11 * dtFactor + 2.2 * dtFactor;
        ring.alpha -= 0.024 * dtFactor;
        ring.lineWidth = Math.max(0.8, ring.lineWidth * 0.96);

        if (ring.alpha <= 0.02 || ring.radius >= ring.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth;
        ctx.shadowColor = '#FBBF24';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Render & update partikel bintang emas
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= Math.pow(p.drag, dtFactor);
        p.vy = p.vy * Math.pow(p.drag, dtFactor) + p.gravity * dtFactor;
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.rotation += p.rotationSpeed * dtFactor;
        p.twinklePhase += p.twinkleSpeed * dtFactor;
        p.alpha -= p.decay * dtFactor;

        if (p.emitsSparkle && particles.length < MAX_PARTICLES && Math.random() < 0.18) {
          particles.push({
            x: p.x,
            y: p.y,
            vx: p.vx * 0.18 + (Math.random() - 0.5) * 0.8,
            vy: p.vy * 0.18 + (Math.random() - 0.5) * 0.8,
            size: 2.4 + Math.random() * 2.2,
            alpha: Math.min(0.8, p.alpha),
            decay: 0.028,
            gravity: 0.03,
            drag: 0.96,
            rotation: 0,
            rotationSpeed: 0.05,
            twinklePhase: 0,
            twinkleSpeed: 0.15,
            kind: 'orb',
            color: '#FFFBEB',
          });
        }

        if (p.alpha <= 0.02 || p.y > height + 50 || p.x < -50 || p.x > width + 50) {
          particles.splice(i, 1);
          continue;
        }

        const twinkleAlpha = p.alpha * (0.78 + 0.22 * Math.sin(p.twinklePhase));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'star5') {
          drawFivePointStar(ctx, p.size, p.color, twinkleAlpha);
        } else if (p.kind === 'star4') {
          drawFourPointStar(ctx, p.size, p.color, twinkleAlpha);
        } else if (p.kind === 'orb') {
          ctx.globalAlpha = Math.max(0, twinkleAlpha);
          ctx.fillStyle = p.color;
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = Math.max(0, twinkleAlpha);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size * 0.36, p.size * 2, p.size * 0.72);
        }
        ctx.restore();
      }

      // 4. Render & update animasi teks mengambang 'Mabrouk!'
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const item = floatingTexts[i];
        if (item.delayMs > 0 && elapsed < item.delayMs) continue;

        item.lifeMs += dt;
        const progress = item.lifeMs / item.maxLifeMs;
        if (progress >= 1) {
          floatingTexts.splice(i, 1);
          continue;
        }

        item.y += item.vy * dtFactor;
        item.x =
          item.baseX +
          Math.sin(item.lifeMs * item.swayFreq + item.phase) * item.swayAmp;

        // Efek pantul skala awal yang luwes
        const popCurve =
          progress < 0.14
            ? 0.5 + (progress / 0.14) * 0.62
            : item.targetScale;
        item.scale += (popCurve - item.scale) * 0.16 * dtFactor;

        if (progress < 0.14) {
          item.alpha = progress / 0.14;
        } else if (progress > 0.72) {
          item.alpha = Math.max(0, (1 - progress) / 0.28);
        } else {
          item.alpha = 1;
        }

        drawFloatingLabel(ctx, item);
      }

      if (
        particles.length > 0 ||
        shockwaves.length > 0 ||
        floatingTexts.length > 0 ||
        hasActiveEmitter
      ) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      timers.forEach((id) => window.clearTimeout(id));
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, stars, bonusCoins, levelTitle]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
};
