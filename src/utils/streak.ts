export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(offsetDays: number, baseDate = new Date()): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return getLocalDateKey(d);
}

export function formatTodayIndonesian(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return getLocalDateKey(date);
  }
}

export interface ChallengeStreakSnapshot {
  /** Jumlah hari beruntun aktif saat ini (tetap aktif jika selesai hari ini atau kemarin) */
  streakDays: number;
  /** Apakah pengguna sudah menyelesaikan minimal 1 tantangan hari ini */
  completedToday: boolean;
  /** Pengali hadiah koin harian berdasarkan jumlah hari streak (1.0x s.d. 2.0x) */
  multiplier: number;
  /** Label ringkas pengali, misal "1.4x" */
  multiplierLabel: string;
  /** Daftar status 7 hari terakhir (dari 6 hari lalu hingga hari ini) */
  recentDays: {
    dateKey: string;
    shortLabel: string;
    isToday: boolean;
    completed: boolean;
  }[];
}

export const MAX_STREAK_MULTIPLIER_DAYS = 5;

/**
 * Pengali hadiah koin harian:
 * 0 hari = 1.0x, 1 hari = 1.2x, 2 hari = 1.4x, 3 hari = 1.6x, 4 hari = 1.8x, 5+ hari = 2.0x
 */
export function getStreakMultiplier(streakDays: number): number {
  const safeDays = Math.max(0, Math.floor(streakDays));
  const bonusSteps = Math.min(safeDays, MAX_STREAK_MULTIPLIER_DAYS);
  return Number((1 + bonusSteps * 0.2).toFixed(1));
}

export function formatStreakMultiplier(multiplier: number): string {
  return `${multiplier.toFixed(1)}x`;
}

export function applyStreakMultiplier(baseCoins: number, multiplier: number): number {
  return Math.max(1, Math.round(baseCoins * multiplier));
}

export function computeChallengeStreakSnapshot(
  challengeStreak = 0,
  lastChallengeCompletedDate?: string,
  completedDates: string[] = [],
  now = new Date()
): ChallengeStreakSnapshot {
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getOffsetDateKey(-1, now);

  const completedToday = lastChallengeCompletedDate === todayKey;
  const isStreakActive =
    completedToday || lastChallengeCompletedDate === yesterdayKey;

  const streakDays = isStreakActive ? Math.max(1, challengeStreak || 1) : 0;
  const multiplier = getStreakMultiplier(streakDays);
  const completedSet = new Set(completedDates);
  if (lastChallengeCompletedDate) {
    completedSet.add(lastChallengeCompletedDate);
  }

  const dayFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'short' });
  const recentDays = Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6;
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    const dateKey = getLocalDateKey(d);
    const isToday = offset === 0;
    const shortLabel = isToday ? 'Hari Ini' : dayFormatter.format(d).replace('.', '');

    // Pastikan hari dalam rentang streak aktif ikut ditandai bila riwayat array belum terisi
    let completed = completedSet.has(dateKey);
    if (!completed && streakDays > 0) {
      const distanceFromLatest = completedToday ? -offset : -offset - 1;
      if (distanceFromLatest >= 0 && distanceFromLatest < streakDays) {
        completed = true;
      }
    }

    return {
      dateKey,
      shortLabel,
      isToday,
      completed,
    };
  });

  return {
    streakDays,
    completedToday,
    multiplier,
    multiplierLabel: formatStreakMultiplier(multiplier),
    recentDays,
  };
}
