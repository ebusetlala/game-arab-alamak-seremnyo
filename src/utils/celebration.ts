import confetti from 'canvas-confetti';

const FANTASY_COLORS = ['#FBBF24', '#FDE68A', '#A855F7', '#C084FC', '#34D399', '#FFFFFF'];

/**
 * Memicu efek partikel confetti & letupan bintang berbasis canvas (canvas-confetti)
 * saat pemain menyelesaikan seluruh misi level, dengan efek puncak saat meraih 3 bintang maksimal.
 * Mengembalikan fungsi pembersih timer agar aman saat komponen unmount.
 */
export function triggerLevelCelebration(stars: 1 | 2 | 3): () => void {
  if (typeof window === 'undefined') return () => {};

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return () => {};

  const timers: number[] = [];

  if (stars === 3) {
    // Gelombang 1: Letupan bintang emas & ungu dari tengah atas
    confetti({
      particleCount: 75,
      spread: 85,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.48 },
      shapes: ['star', 'circle'],
      colors: FANTASY_COLORS,
      scalar: 1.15,
      zIndex: 80,
    });

    // Gelombang 2: Meriam confetti bintang dari kiri & kanan layar
    timers.push(
      window.setTimeout(() => {
        confetti({
          particleCount: 55,
          angle: 60,
          spread: 62,
          origin: { x: 0.08, y: 0.72 },
          shapes: ['star', 'square'],
          colors: FANTASY_COLORS,
          scalar: 1.05,
          zIndex: 80,
        });
        confetti({
          particleCount: 55,
          angle: 120,
          spread: 62,
          origin: { x: 0.92, y: 0.72 },
          shapes: ['star', 'square'],
          colors: FANTASY_COLORS,
          scalar: 1.05,
          zIndex: 80,
        });
      }, 240)
    );

    // Gelombang 3: Letupan bintang penuh (starburst) di puncak perayaan
    timers.push(
      window.setTimeout(() => {
        confetti({
          particleCount: 65,
          spread: 110,
          startVelocity: 36,
          decay: 0.91,
          origin: { x: 0.5, y: 0.34 },
          shapes: ['star'],
          colors: ['#FBBF24', '#FDE68A', '#A855F7', '#E9D5FF'],
          scalar: 1.3,
          zIndex: 80,
        });
      }, 560)
    );
  } else {
    // Penyelesaian level 1–2 bintang: letupan confetti hangat
    confetti({
      particleCount: 45,
      spread: 68,
      startVelocity: 34,
      origin: { x: 0.5, y: 0.52 },
      shapes: ['star', 'circle'],
      colors: ['#FBBF24', '#FDE68A', '#A855F7'],
      scalar: 1.0,
      zIndex: 80,
    });
  }

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
  };
}

/**
 * Letupan confetti bintang emas kecil dari sudut Rubah Magis saat menjawab benar.
 */
export function triggerFoxGoldStarsBurst(): void {
  if (typeof window === 'undefined') return;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  confetti({
    particleCount: 28,
    angle: 55,
    spread: 60,
    startVelocity: 32,
    origin: { x: 0.1, y: 0.84 },
    shapes: ['star'],
    colors: ['#FBBF24', '#FDE68A', '#F59E0B', '#FFFFFF'],
    scalar: 1.05,
    zIndex: 75,
  });
}
