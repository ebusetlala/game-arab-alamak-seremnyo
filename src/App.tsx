/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Sparkles } from 'lucide-react';
import { AssetManagerModal } from './components/AssetManagerModal';
import { BadgesView } from './components/BadgesView';
import { DailyLoginBonusModal } from './components/DailyLoginBonusModal';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary';
import { LeaderboardView } from './components/LeaderboardView';
import { LevelPlayView } from './components/LevelPlayView';
import { LevelSelectMap } from './components/LevelSelectMap';
import {
  LevelTransitionData,
  LevelTransitionOverlay,
} from './components/LevelTransitionOverlay';
import { MagicAuraCanvas } from './components/MagicAuraCanvas';
import { ShakeEffect, useShakeEffect } from './components/ShakeEffect';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import {
  AssetKey,
  DEFAULT_GAME_ASSETS,
  loadCustomAssets,
  saveCustomAssets,
} from './config/assets';
import { getChallengeLearningMeta, WORLD_LEVELS } from './data/gameData';
import {
  auth,
  clampInt,
  computeLeaderboardScore,
  db,
  handleFirestoreError,
  LEADERBOARD_LIMITS,
  OperationType,
  recordLearningEvent,
  sanitizeAvatarKey,
  sanitizeDisplayName,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { FloatingReward, GameScreen, PlayerProgress } from './types/game';
import { playSfx, stopSpeech } from './utils/audio';
import {
  getSoundscapeForState,
  SOUNDSCAPE_META,
  soundscapeManager,
} from './utils/soundscape';
import {
  computeChallengeStreakSnapshot,
  formatTodayIndonesian,
  getLocalDateKey,
  getOffsetDateKey,
} from './utils/streak';

const PROGRESS_STORAGE_KEY = 'rahasia_malam_progress_v1';

const INITIAL_PROGRESS: PlayerProgress = {
  coins: 0,
  levels: {
    1: { completed: false, stars: 0, bestCoins: 0 },
    2: { completed: false, stars: 0, bestCoins: 0 },
    3: { completed: false, stars: 0, bestCoins: 0 },
  },
  unlockedBadges: [],
  lanternSuccessCount: 0,
  scrollSuccessCount: 0,
  solvedChallengeIds: [],
  tutorialCompleted: false,
  seenTutorialLevels: [],
  soundEnabled: true,
  ambientEnabled: true,
  voiceoverEnabled: true,
  arabicFont: 'amiri',
  dailyBonusStreak: 0,
  challengeStreak: 0,
  dailyChallengeCompletedDates: [],
};

function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const seenLevels = Array.isArray(parsed.seenTutorialLevels)
      ? parsed.seenTutorialLevels
      : parsed.tutorialCompleted
        ? [1]
        : [];
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      seenTutorialLevels: seenLevels,
      levels: {
        ...INITIAL_PROGRESS.levels,
        ...(parsed.levels || {}),
      },
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [progress, setProgress] = useState<PlayerProgress>(loadProgress);
  const [customAssets, setCustomAssets] = useState<Partial<Record<AssetKey, string>>>(
    loadCustomAssets
  );
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isDailyBonusOpen, setIsDailyBonusOpen] = useState(false);
  const [floatingRewards, setFloatingRewards] = useState<FloatingReward[]>([]);
  const [levelTransition, setLevelTransition] = useState<LevelTransitionData | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncFatalError, setSyncFatalError] = useState<Error | null>(null);
  const { shakeKey, intensity: shakeIntensity, triggerShake } = useShakeEffect();
  const transitionTimersRef = useRef<number[]>([]);
  const preloadedImagesRef = useRef<HTMLImageElement[]>([]);
  const dailyBonusCheckedRef = useRef(false);

  const defaultAssetUrls = Array.from(new Set(Object.values(DEFAULT_GAME_ASSETS)));
  const [preloadState, setPreloadState] = useState<{
    loaded: number;
    total: number;
    ready: boolean;
  }>({
    loaded: 0,
    total: defaultAssetUrls.length,
    ready: defaultAssetUrls.length === 0,
  });

  if (syncFatalError) {
    throw syncFatalError;
  }

  const clearTransitionTimers = () => {
    transitionTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    transitionTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearTransitionTimers();
  }, []);

  // Image Preloader: muat seluruh aset gambar default (/assets/game/*) ke cache browser sebelum layar utama tampil
  useEffect(() => {
    const urlsToPreload = Array.from(
      new Set([
        ...Object.values(DEFAULT_GAME_ASSETS),
        ...Object.values(customAssets).filter(
          (val): val is string => typeof val === 'string' && val.trim().length > 0
        ),
      ])
    );

    if (urlsToPreload.length === 0) {
      setPreloadState({ loaded: 0, total: 0, ready: true });
      return;
    }

    let cancelled = false;
    let completedCount = 0;
    let finishTimer: number | null = null;
    const totalCount = urlsToPreload.length;
    setPreloadState({ loaded: 0, total: totalCount, ready: false });

    const finishPreloading = (immediate: boolean) => {
      if (cancelled) return;
      if (immediate) {
        setPreloadState({ loaded: totalCount, total: totalCount, ready: true });
      } else {
        finishTimer = window.setTimeout(() => {
          if (!cancelled) {
            setPreloadState({ loaded: totalCount, total: totalCount, ready: true });
          }
        }, 180);
      }
    };

    const safetyTimeout = window.setTimeout(() => {
      finishPreloading(true);
    }, 6000);

    const images: HTMLImageElement[] = [];
    preloadedImagesRef.current = images;

    const markImageDone = () => {
      if (cancelled) return;
      completedCount += 1;
      setPreloadState((prev) => ({
        ...prev,
        loaded: Math.min(totalCount, completedCount),
        total: totalCount,
      }));
      if (completedCount >= totalCount) {
        window.clearTimeout(safetyTimeout);
        finishPreloading(false);
      }
    };

    urlsToPreload.forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      let settled = false;

      const handleSettled = () => {
        if (settled) return;
        settled = true;
        markImageDone();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .catch(() => undefined)
            .finally(handleSettled);
        } else {
          handleSettled();
        }
      };
      img.onerror = handleSettled;
      img.src = url;
      images.push(img);

      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .catch(() => undefined)
            .finally(handleSettled);
        } else {
          handleSettled();
        }
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
      if (finishTimer !== null) window.clearTimeout(finishTimer);
    };
    // Sengaja hanya dijalankan saat aplikasi pertama kali dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tampilkan modal bonus harian otomatis saat peluncuran pertama di hari ini setelah aset siap
  useEffect(() => {
    if (!preloadState.ready || dailyBonusCheckedRef.current) return;
    const todayKey = getLocalDateKey();
    if (progress.lastDailyBonusDate === todayKey) {
      dailyBonusCheckedRef.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      dailyBonusCheckedRef.current = true;
      setIsDailyBonusOpen(true);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [preloadState.ready, progress.lastDailyBonusDate]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Abaikan jika penyimpanan browser tidak tersedia
    }
  }, [progress]);

  const currentSoundscapeId = getSoundscapeForState(screen, activeLevelId);

  useEffect(() => {
    soundscapeManager.sync(currentSoundscapeId, progress.ambientEnabled);
  }, [currentSoundscapeId, progress.ambientEnabled]);

  useEffect(() => {
    return () => {
      soundscapeManager.stop();
    };
  }, []);

  const totalStars = Object.values(progress.levels).reduce((acc, lvl) => acc + lvl.stars, 0);

  // Sinkronisasi otomatis skor jika pemain sudah login & sudah memiliki entri di papan peringkat
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let cancelled = false;
    const syncExistingScore = async () => {
      const docPath = `leaderboard/${firebaseUser.uid}`;
      const docRef = doc(db, 'leaderboard', firebaseUser.uid);

      try {
        let snap;
        try {
          snap = await getDoc(docRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, docPath);
        }

        if (cancelled || !snap || !snap.exists()) return;

        const existingData = snap.data();
        const safeCoins = clampInt(progress.coins, 0, LEADERBOARD_LIMITS.COINS_MAX);
        const safeStars = clampInt(totalStars, 0, LEADERBOARD_LIMITS.STARS_MAX);
        const safeBadges = clampInt(
          progress.unlockedBadges.length,
          0,
          LEADERBOARD_LIMITS.BADGES_MAX
        );
        const safeScore = computeLeaderboardScore(safeCoins, safeStars, safeBadges);

        if (
          Number(existingData.score || 0) === safeScore &&
          Number(existingData.coins || 0) === safeCoins &&
          Number(existingData.totalStars || 0) === safeStars &&
          Number(existingData.badgeCount || 0) === safeBadges
        ) {
          return;
        }

        try {
          await updateDoc(docRef, {
            displayName: sanitizeDisplayName(String(existingData.displayName || '')),
            avatarKey: sanitizeAvatarKey(String(existingData.avatarKey || 'aisyah')),
            coins: safeCoins,
            totalStars: safeStars,
            badgeCount: safeBadges,
            score: safeScore,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, docPath);
        }
      } catch (wrapped) {
        if (!cancelled) {
          setSyncFatalError(wrapped as Error);
        }
      }
    };

    void syncExistingScore();
    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    firebaseUser,
    progress.coins,
    progress.unlockedBadges.length,
    totalStars,
  ]);

  const triggerFloatingReward = (amount: number, label = 'Koin') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFloatingRewards((prev) => [...prev, { id, amount, label }]);
    setTimeout(() => {
      setFloatingRewards((prev) => prev.filter((r) => r.id !== id));
    }, 1450);
  };

  const triggerScreenTransition = (
    nextScreen: GameScreen,
    meta: { eyebrowLabel: string; title: string; arabicTitle: string; levelNumber?: number },
    durationMs = 820
  ) => {
    clearTransitionTimers();

    setLevelTransition({
      key: Date.now(),
      levelNumber: meta.levelNumber,
      eyebrowLabel: meta.eyebrowLabel,
      title: meta.title,
      arabicTitle: meta.arabicTitle,
      durationMs,
    });

    const switchTimer = window.setTimeout(() => {
      if (meta.levelNumber) {
        setActiveLevelId(meta.levelNumber);
      }
      setScreen(nextScreen);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, Math.round(durationMs * 0.39));

    const endTimer = window.setTimeout(() => {
      setLevelTransition(null);
    }, durationMs);

    transitionTimersRef.current = [switchTimer, endTimer];
  };

  const handleSelectLevel = (levelId: number) => {
    const targetWorld = WORLD_LEVELS.find((w) => w.id === levelId) || WORLD_LEVELS[0];
    triggerScreenTransition(
      'PLAYING',
      {
        levelNumber: targetWorld.id,
        eyebrowLabel: `Memasuki Dunia ${targetWorld.id}`,
        title: targetWorld.title,
        arabicTitle: targetWorld.arabicTitle,
      },
      980
    );
  };

  const handleChallengeSolved = (
    challengeId: string,
    levelId: number,
    challengeType: 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice',
    rewardCoins: number
  ) => {
    playSfx('correct', progress.soundEnabled);
    setTimeout(() => playSfx('coin', progress.soundEnabled), 240);
    triggerFloatingReward(rewardCoins);

    const nextLanternCount =
      challengeType === 'lantern_vocab' ? progress.lanternSuccessCount + 1 : progress.lanternSuccessCount;
    const nextScrollCount =
      challengeType === 'scroll_arrange' ? progress.scrollSuccessCount + 1 : progress.scrollSuccessCount;

    const unlockedNewArtifact =
      (nextLanternCount >= 4 && !progress.unlockedBadges.includes('badge-lantern')) ||
      (nextScrollCount >= 3 && !progress.unlockedBadges.includes('badge-scroll'));

    if (unlockedNewArtifact) {
      triggerShake({ intensity: 'intense', durationMs: 560 });
    } else if (challengeType === 'scroll_arrange') {
      triggerShake({ intensity: 'medium', durationMs: 480 });
    }

    setProgress((prev) => {
      const nextLantern =
        challengeType === 'lantern_vocab' ? prev.lanternSuccessCount + 1 : prev.lanternSuccessCount;
      const nextScroll =
        challengeType === 'scroll_arrange' ? prev.scrollSuccessCount + 1 : prev.scrollSuccessCount;

      const badges = new Set(prev.unlockedBadges);
      if (nextLantern >= 4) badges.add('badge-lantern');
      if (nextScroll >= 3) badges.add('badge-scroll');

      const solvedSet = new Set(prev.solvedChallengeIds || []);
      solvedSet.add(challengeId);

      // Perbarui streak harian saat pemain menyelesaikan minimal 1 tantangan hari ini
      const todayKey = getLocalDateKey();
      const yesterdayKey = getOffsetDateKey(-1);
      const prevStreak = prev.challengeStreak || 0;
      const nextChallengeStreak =
        prev.lastChallengeCompletedDate === todayKey
          ? Math.max(1, prevStreak)
          : prev.lastChallengeCompletedDate === yesterdayKey
            ? prevStreak + 1
            : 1;

      const completedDatesSet = new Set(prev.dailyChallengeCompletedDates || []);
      completedDatesSet.add(todayKey);
      const trimmedCompletedDates = Array.from(completedDatesSet).sort().slice(-14);

      return {
        ...prev,
        coins: prev.coins + rewardCoins,
        lanternSuccessCount: nextLantern,
        scrollSuccessCount: nextScroll,
        solvedChallengeIds: Array.from(solvedSet),
        unlockedBadges: Array.from(badges),
        challengeStreak: nextChallengeStreak,
        lastChallengeCompletedDate: todayKey,
        dailyChallengeCompletedDates: trimmedCompletedDates,
      };
    });

    if (authReady && firebaseUser) {
      const meta = getChallengeLearningMeta(challengeId);
      void recordLearningEvent(firebaseUser.uid, {
        challengeId,
        levelId,
        challengeType,
        isCorrect: true,
        wordsCount: meta.wordsCount,
        coinsEarned: rewardCoins,
        arabicTerm: meta.arabicTerm,
      }).catch((err) => {
        setSyncFatalError(err as Error);
      });
    }
  };

  const handleChallengeMistake = (
    challengeId: string,
    levelId: number,
    challengeType: 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice'
  ) => {
    playSfx('wrong', progress.soundEnabled);

    if (authReady && firebaseUser) {
      const meta = getChallengeLearningMeta(challengeId);
      void recordLearningEvent(firebaseUser.uid, {
        challengeId,
        levelId,
        challengeType,
        isCorrect: false,
        wordsCount: 0,
        coinsEarned: 0,
        arabicTerm: meta.arabicTerm,
      }).catch((err) => {
        setSyncFatalError(err as Error);
      });
    }
  };

  const handleCrystalHint = () => {
    playSfx('crystal', progress.soundEnabled);
  };

  const handleLevelFinished = (
    levelId: number,
    stars: 1 | 2 | 3,
    bonusCoins: number,
    badgeId: string
  ) => {
    playSfx('coin', progress.soundEnabled);
    triggerFloatingReward(bonusCoins);

    const isFirstClearOrNewBadge =
      !progress.levels[levelId]?.completed || !progress.unlockedBadges.includes(badgeId);
    triggerShake({
      intensity: isFirstClearOrNewBadge ? 'intense' : 'medium',
      durationMs: isFirstClearOrNewBadge ? 560 : 480,
    });

    setProgress((prev) => {
      const prevLvl = prev.levels[levelId] || { completed: false, stars: 0, bestCoins: 0 };
      const bestStars = Math.max(prevLvl.stars, stars) as 0 | 1 | 2 | 3;

      const updatedLevels = {
        ...prev.levels,
        [levelId]: {
          completed: true,
          stars: bestStars,
          bestCoins: Math.max(prevLvl.bestCoins, bonusCoins),
        },
      };

      const newTotalStars = Object.values(updatedLevels).reduce((acc, l) => acc + l.stars, 0);
      const badges = new Set(prev.unlockedBadges);
      badges.add(badgeId);
      if (newTotalStars >= 9) {
        badges.add('badge-stars');
      }

      return {
        ...prev,
        coins: prev.coins + bonusCoins,
        levels: updatedLevels,
        unlockedBadges: Array.from(badges),
      };
    });
  };

  const handleUpdateAsset = (key: AssetKey, dataUrl: string) => {
    const next = { ...customAssets, [key]: dataUrl };
    setCustomAssets(next);
    saveCustomAssets(next);
  };

  const handleResetAsset = (key: AssetKey) => {
    const next = { ...customAssets };
    delete next[key];
    setCustomAssets(next);
    saveCustomAssets(next);
  };

  const handleResetAllAssets = () => {
    setCustomAssets({});
    saveCustomAssets({});
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...INITIAL_PROGRESS,
      soundEnabled: prev.soundEnabled,
      ambientEnabled: prev.ambientEnabled,
      voiceoverEnabled: prev.voiceoverEnabled,
      arabicFont: prev.arabicFont,
      lastDailyBonusDate: prev.lastDailyBonusDate,
      lastDailyBonusClaimedDate: prev.lastDailyBonusClaimedDate,
      dailyBonusStreak: prev.dailyBonusStreak,
      lastDailyBonusCoins: prev.lastDailyBonusCoins,
    }));
  };

  const handleClaimDailyBonus = (rewardCoins: number) => {
    const today = getLocalDateKey();
    const yesterday = getOffsetDateKey(-1);
    triggerFloatingReward(rewardCoins, 'Bonus Harian');

    setProgress((prev) => {
      if (prev.lastDailyBonusClaimedDate === today) {
        return { ...prev, lastDailyBonusDate: today };
      }
      const nextStreak =
        prev.lastDailyBonusClaimedDate === yesterday
          ? (prev.dailyBonusStreak || 0) + 1
          : 1;
      return {
        ...prev,
        coins: prev.coins + rewardCoins,
        lastDailyBonusDate: today,
        lastDailyBonusClaimedDate: today,
        dailyBonusStreak: nextStreak,
        lastDailyBonusCoins: rewardCoins,
      };
    });
  };

  const handleCloseDailyBonus = () => {
    const today = getLocalDateKey();
    setIsDailyBonusOpen(false);
    setProgress((prev) =>
      prev.lastDailyBonusDate === today
        ? prev
        : { ...prev, lastDailyBonusDate: today }
    );
  };

  const handleToggleAmbient = () => {
    setProgress((prev) => {
      const next = !prev.ambientEnabled;
      soundscapeManager.unlockAndSync(currentSoundscapeId, next);
      return { ...prev, ambientEnabled: next };
    });
  };

  const activeWorld = WORLD_LEVELS.find((w) => w.id === activeLevelId) || WORLD_LEVELS[0];
  const streakSnapshot = computeChallengeStreakSnapshot(
    progress.challengeStreak,
    progress.lastChallengeCompletedDate,
    progress.dailyChallengeCompletedDates
  );
  const todayLabel = formatTodayIndonesian();

  const preloadPercent =
    preloadState.total > 0
      ? Math.min(100, Math.round((preloadState.loaded / preloadState.total) * 100))
      : 100;

  return (
    <FirebaseErrorBoundary>
      <div className="relative min-h-screen overflow-x-hidden bg-[#070B1E] text-[#F4EFE6]">
      {/* Latar langit malam berbintang halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(88,28,135,0.22)_0%,_rgba(15,23,66,0.35)_45%,_#070B1E_100%)]"
      />

      {/* Lapisan Aura Magis Global dengan partikel melayang adaptif sesuai tema level */}
      <MagicAuraCanvas screen={screen} activeLevelId={activeLevelId} />

      {!preloadState.ready ? (
        <div
          role="status"
          aria-live="polite"
          className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#0D1433]/90 p-8 shadow-[0_24px_60px_rgba(3,5,18,0.85)] backdrop-blur-md">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/45 bg-amber-400/15 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.3)]">
              <Sparkles className="h-7 w-7 animate-pulse" aria-hidden="true" />
            </div>

            <div
              lang="ar"
              dir="rtl"
              className="font-arabic text-2xl font-bold text-amber-200"
            >
              أَسْرَارُ اللَّيْلِ
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold text-white">
              Rahasia Malam
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Menyiapkan ilustrasi karakter, ekspresi rubah, dan latar dunia ke dalam memori agar tampilan mulus tanpa kedipan...
            </p>

            <div className="mt-6">
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-amber-400/25 bg-[#070B1E]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-purple-400 transition-all duration-200"
                  style={{ width: `${preloadPercent}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-amber-200/90 tabular-nums">
                <span>Memuat Aset Visual</span>
                <span>
                  {preloadState.loaded} / {preloadState.total} ({preloadPercent}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
      <ShakeEffect activeKey={shakeKey} intensity={shakeIntensity}>
      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar
          currentScreen={screen}
          onNavigate={(nextScreen) => {
            playSfx('click', progress.soundEnabled);
            setScreen(nextScreen);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAssets={() => {
            playSfx('click', progress.soundEnabled);
            setIsAssetModalOpen(true);
          }}
          coins={progress.coins}
          totalStars={totalStars}
          soundEnabled={progress.soundEnabled}
          onToggleSound={() =>
            setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
          }
          floatingRewards={floatingRewards}
        />

        <div className="flex-1">
          {screen === 'TITLE_MENU' && (
            <TitleScreen
              onStartAdventure={() => {
                triggerScreenTransition('LEVEL_SELECT', {
                  eyebrowLabel: 'Membuka Peta Petualangan',
                  title: 'Pilih Dunia Malam',
                  arabicTitle: 'خَرِيطَةُ المَمْلَكَةِ',
                });
              }}
              onOpenBadges={() => {
                playSfx('click', progress.soundEnabled);
                setScreen('BADGES');
              }}
              customAssets={customAssets}
              totalStars={totalStars}
              coins={progress.coins}
              streakSnapshot={streakSnapshot}
            />
          )}

          {screen === 'LEVEL_SELECT' && (
            <LevelSelectMap
              progress={progress}
              onSelectLevel={handleSelectLevel}
              onOpenSettings={() => setIsAssetModalOpen(true)}
              customAssets={customAssets}
            />
          )}

          {screen === 'PLAYING' && (
            <LevelPlayView
              key={activeWorld.id}
              level={activeWorld}
              arabicFont={progress.arabicFont}
              soundEnabled={progress.soundEnabled}
              voiceoverEnabled={progress.voiceoverEnabled}
              onToggleArabicFont={() =>
                setProgress((prev) => ({
                  ...prev,
                  arabicFont: prev.arabicFont === 'amiri' ? 'naskh' : 'amiri',
                }))
              }
              onExitToMap={() => {
                stopSpeech();
                triggerScreenTransition('LEVEL_SELECT', {
                  eyebrowLabel: 'Kembali ke Peta Dunia',
                  title: 'Peta Level Petualangan',
                  arabicTitle: 'خَرِيطَةُ المَمْلَكَةِ',
                });
              }}
              onOpenSettings={() => setIsAssetModalOpen(true)}
              onGoToNextLevel={handleSelectLevel}
              onOpenBadges={() => setScreen('BADGES')}
              onChallengeSolved={handleChallengeSolved}
              onChallengeMistake={handleChallengeMistake}
              onCrystalHint={handleCrystalHint}
              onLevelFinished={handleLevelFinished}
              shouldAutoShowTutorial={
                !(progress.seenTutorialLevels || []).includes(activeWorld.id)
              }
              onTutorialComplete={() =>
                setProgress((prev) => {
                  const seen = prev.seenTutorialLevels || [];
                  const nextSeen = seen.includes(activeWorld.id)
                    ? seen
                    : [...seen, activeWorld.id];
                  return {
                    ...prev,
                    tutorialCompleted: true,
                    seenTutorialLevels: nextSeen,
                  };
                })
              }
              customAssets={customAssets}
            />
          )}

          {screen === 'BADGES' && (
            <BadgesView
              progress={progress}
              customAssets={customAssets}
              user={firebaseUser}
              authReady={authReady}
              onSignIn={async () => {
                await signInWithGoogle();
              }}
              onBackToMap={() => setScreen('LEVEL_SELECT')}
              onResetProgress={handleResetProgress}
            />
          )}

          {screen === 'LEADERBOARD' && (
            <LeaderboardView
              progress={progress}
              totalStars={totalStars}
              customAssets={customAssets}
              user={firebaseUser}
              authReady={authReady}
              onSignIn={async () => {
                await signInWithGoogle();
              }}
              onSignOut={async () => {
                await signOutUser();
              }}
              onBackToMap={() => setScreen('LEVEL_SELECT')}
            />
          )}
        </div>
      </div>
      </ShakeEffect>

      <AssetManagerModal
        isOpen={isAssetModalOpen}
        onClose={() => setIsAssetModalOpen(false)}
        customAssets={customAssets}
        onUpdateAsset={handleUpdateAsset}
        onResetAsset={handleResetAsset}
        onResetAllAssets={handleResetAllAssets}
        soundEnabled={progress.soundEnabled}
        onToggleSound={() =>
          setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        ambientEnabled={progress.ambientEnabled}
        onToggleAmbient={handleToggleAmbient}
        voiceoverEnabled={progress.voiceoverEnabled}
        onToggleVoiceover={() =>
          setProgress((prev) => {
            const next = !prev.voiceoverEnabled;
            if (!next) stopSpeech();
            return { ...prev, voiceoverEnabled: next };
          })
        }
        activeSoundscape={SOUNDSCAPE_META[currentSoundscapeId]}
        arabicFont={progress.arabicFont}
        onToggleArabicFont={() =>
          setProgress((prev) => ({
            ...prev,
            arabicFont: prev.arabicFont === 'amiri' ? 'naskh' : 'amiri',
          }))
        }
      />

      <DailyLoginBonusModal
        isOpen={isDailyBonusOpen}
        streakSnapshot={streakSnapshot}
        todayLabel={todayLabel}
        customAssets={customAssets}
        soundEnabled={progress.soundEnabled}
        onClaim={handleClaimDailyBonus}
        onClose={handleCloseDailyBonus}
      />

      <LevelTransitionOverlay
        transition={levelTransition}
        soundEnabled={progress.soundEnabled}
      />
        </>
      )}
      </div>
    </FirebaseErrorBoundary>
  );
}
