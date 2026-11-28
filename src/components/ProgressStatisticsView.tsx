import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  CloudUpload,
  Coins,
  Loader2,
  LogIn,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getChallengeLearningMeta, WORLD_LEVELS } from '../data/gameData';
import {
  db,
  handleFirestoreError,
  OperationType,
  recordLearningEvent,
} from '../firebase';
import {
  ChallengeType,
  LearningEventRecord,
  PlayerProgress,
} from '../types/game';

interface ProgressStatisticsViewProps {
  progress: PlayerProgress;
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onBackToMap: () => void;
}

interface TimelinePoint {
  stepLabel: string;
  fullTimeLabel: string;
  kataDikuasai: number;
  misiSelesai: number;
  arabicTerm: string;
  worldLabel: string;
}

interface CategoryStatPoint {
  kategori: string;
  dikuasai: number;
  latihanUlang: number;
  targetMisi: number;
}

const CHALLENGE_TYPE_LABELS: Record<ChallengeType, string> = {
  lantern_vocab: 'Lentera Kosakata',
  scroll_arrange: 'Gulungan Kalimat',
  dialogue_choice: 'Dialog Tim',
};

function formatTimeShort(ms: number): string {
  const date = new Date(ms);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateTimeFull(ms: number): string {
  const date = new Date(ms);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ProgressStatisticsView: React.FC<ProgressStatisticsViewProps> = ({
  progress,
  user,
  authReady,
  onSignIn,
  onBackToMap,
}) => {
  const [events, setEvents] = useState<LearningEventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSyncingLocal, setIsSyncingLocal] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const autoSyncedUidRef = useRef<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  // Hitung daftar ID misi yang sudah dikuasai secara lokal (baik dari solvedChallengeIds maupun level selesai)
  const localSolvedIds = useMemo(() => {
    const ids = new Set<string>(progress.solvedChallengeIds || []);
    WORLD_LEVELS.forEach((lvl) => {
      if (progress.levels[lvl.id]?.completed) {
        lvl.challenges.forEach((ch) => ids.add(ch.id));
      }
    });
    return Array.from(ids);
  }, [progress.levels, progress.solvedChallengeIds]);

  useEffect(() => {
    if (!authReady || !user) {
      setEvents([]);
      setIsLoading(false);
      autoSyncedUidRef.current = null;
      return;
    }

    setIsLoading(true);
    const eventsQuery = query(
      collection(db, 'learning_events'),
      where('userId', '==', user.uid),
      limit(150)
    );

    const unsubscribe = onSnapshot(
      eventsQuery,
      (snapshot) => {
        const list: LearningEventRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          let createdAtMs = Date.now();
          if (data.createdAt instanceof Timestamp) {
            createdAtMs = data.createdAt.toMillis();
          } else if (
            data.createdAt &&
            typeof data.createdAt === 'object' &&
            'toMillis' in data.createdAt &&
            typeof (data.createdAt as { toMillis: () => number }).toMillis === 'function'
          ) {
            createdAtMs = (data.createdAt as { toMillis: () => number }).toMillis();
          }

          list.push({
            id: docSnap.id,
            userId: String(data.userId || user.uid),
            challengeId: String(data.challengeId || ''),
            levelId: Number(data.levelId || 1),
            challengeType: (data.challengeType || 'lantern_vocab') as ChallengeType,
            isCorrect: Boolean(data.isCorrect),
            wordsCount: Number(data.wordsCount || 0),
            coinsEarned: Number(data.coinsEarned || 0),
            arabicTerm: String(data.arabicTerm || ''),
            createdAtMs,
          });
        });

        list.sort((a, b) => a.createdAtMs - b.createdAtMs);
        setEvents(list);
        setIsLoading(false);
      },
      (error) => {
        setIsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'learning_events');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  // Identifikasi tantangan lokal yang belum tercatat di Firestore learning_events
  const missingLocalIds = useMemo(() => {
    const loggedSolved = new Set(
      events.filter((e) => e.isCorrect).map((e) => e.challengeId)
    );
    return localSolvedIds.filter((id) => !loggedSolved.has(id));
  }, [events, localSolvedIds]);

  const handleSyncLocalProgress = async (silent = false) => {
    if (!user || missingLocalIds.length === 0) return;
    setIsSyncingLocal(true);
    if (!silent) setSyncMessage(null);

    try {
      for (const challengeId of missingLocalIds) {
        const meta = getChallengeLearningMeta(challengeId);
        const challengeObj = WORLD_LEVELS.flatMap((l) => l.challenges).find(
          (c) => c.id === challengeId
        );
        await recordLearningEvent(user.uid, {
          challengeId,
          levelId: meta.levelId,
          challengeType: meta.challengeType,
          isCorrect: true,
          wordsCount: meta.wordsCount,
          coinsEarned: challengeObj?.rewardCoins || 50,
          arabicTerm: meta.arabicTerm,
          deterministicId: `${user.uid}_sync_${challengeId}`,
        });
      }
      if (!silent) {
        setSyncMessage(
          `${missingLocalIds.length} riwayat kosakata lokal berhasil disinkronkan ke Firestore.`
        );
      }
    } catch (err) {
      setFatalError(err as Error);
    } finally {
      setIsSyncingLocal(false);
    }
  };

  // Sinkronisasi otomatis satu kali saat pengguna masuk dan snapshot awal sudah dimuat
  useEffect(() => {
    if (
      authReady &&
      user &&
      !isLoading &&
      autoSyncedUidRef.current !== user.uid &&
      missingLocalIds.length > 0
    ) {
      autoSyncedUidRef.current = user.uid;
      void handleSyncLocalProgress(true);
    } else if (authReady && user && !isLoading && missingLocalIds.length === 0) {
      autoSyncedUidRef.current = user.uid;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user, isLoading, missingLocalIds.length]);

  const totalAvailableChallenges = useMemo(
    () => WORLD_LEVELS.reduce((sum, lvl) => sum + lvl.challenges.length, 0),
    []
  );

  const totalAvailableWords = useMemo(
    () =>
      WORLD_LEVELS.reduce(
        (sum, lvl) =>
          sum +
          lvl.challenges.reduce(
            (cSum, ch) => cSum + getChallengeLearningMeta(ch.id).wordsCount,
            0
          ),
        0
      ),
    []
  );

  // Agregasi data untuk kartu KPI dan grafik Recharts
  const stats = useMemo(() => {
    const masteredMap = new Map<string, LearningEventRecord>();
    const timelineData: TimelinePoint[] = [];

    let correctAttempts = 0;
    let totalAttempts = events.length;
    let totalCoinsLogged = 0;
    let cumulativeWords = 0;
    let cumulativeChallenges = 0;

    const categoryTotals: Record<
      ChallengeType,
      { masteredSet: Set<string>; mistakes: number; targetMisi: number }
    > = {
      lantern_vocab: { masteredSet: new Set(), mistakes: 0, targetMisi: 0 },
      scroll_arrange: { masteredSet: new Set(), mistakes: 0, targetMisi: 0 },
      dialogue_choice: { masteredSet: new Set(), mistakes: 0, targetMisi: 0 },
    };

    WORLD_LEVELS.forEach((lvl) => {
      lvl.challenges.forEach((ch) => {
        categoryTotals[ch.type].targetMisi += 1;
      });
    });

    events.forEach((ev, index) => {
      totalCoinsLogged += ev.coinsEarned;
      if (ev.isCorrect) {
        correctAttempts += 1;
        categoryTotals[ev.challengeType]?.masteredSet.add(ev.challengeId);

        if (!masteredMap.has(ev.challengeId)) {
          masteredMap.set(ev.challengeId, ev);
          cumulativeWords += Math.max(1, ev.wordsCount);
          cumulativeChallenges += 1;

          timelineData.push({
            stepLabel: `${formatTimeShort(ev.createdAtMs)} (#${timelineData.length + 1})`,
            fullTimeLabel: formatDateTimeFull(ev.createdAtMs),
            kataDikuasai: cumulativeWords,
            misiSelesai: cumulativeChallenges,
            arabicTerm: ev.arabicTerm,
            worldLabel: `Dunia ${ev.levelId} · ${CHALLENGE_TYPE_LABELS[ev.challengeType]}`,
          });
        } else if (index === events.length - 1 && timelineData.length > 0) {
          // Pastikan titik terakhir selalu terpantau bila pengguna mengulang misi yang sama
          timelineData[timelineData.length - 1] = {
            ...timelineData[timelineData.length - 1],
            fullTimeLabel: formatDateTimeFull(ev.createdAtMs),
          };
        }
      } else {
        if (categoryTotals[ev.challengeType]) {
          categoryTotals[ev.challengeType].mistakes += 1;
        }
      }
    });

    const categoryData: CategoryStatPoint[] = (
      ['lantern_vocab', 'scroll_arrange', 'dialogue_choice'] as ChallengeType[]
    ).map((type) => ({
      kategori: CHALLENGE_TYPE_LABELS[type],
      dikuasai: categoryTotals[type].masteredSet.size,
      latihanUlang: categoryTotals[type].mistakes,
      targetMisi: categoryTotals[type].targetMisi,
    }));

    const accuracyPct =
      totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

    const recentMastered = Array.from(masteredMap.values()).reverse().slice(0, 8);

    return {
      wordsMastered: cumulativeWords,
      missionsMastered: masteredMap.size,
      totalAttempts,
      correctAttempts,
      accuracyPct,
      totalCoinsLogged,
      timelineData,
      categoryData,
      recentMastered,
    };
  }, [events]);

  const handleGoogleSignInClick = async () => {
    setAuthMessage(null);
    setIsSigningIn(true);
    try {
      await onSignIn();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthMessage('Jendela masuk Google ditutup sebelum selesai.');
      } else {
        setAuthMessage(
          'Gagal masuk dengan akun Google. Pastikan pop-up diizinkan lalu coba lagi.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-[260px] items-center justify-center gap-3 rounded-2xl border border-amber-400/15 bg-[#0D1433]/80 p-8 text-sm text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
        <span>Memeriksa sesi akun untuk membaca statistik Firestore...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="rounded-2xl border border-purple-400/25 bg-gradient-to-br from-[#11193F] to-[#0B1028] p-8 shadow-xl">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-300">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Statistik Progres Belajar Berbasis Cloud Firestore</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Masuk dengan Google untuk Melihat Grafik Perkembangan Belajarmu
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Riwayat kosakata Arab yang berhasil kamu kuasai, akurasi jawaban, dan progres tiap dunia disimpan secara aman di Firestore. Masuk dengan akun Google untuk melihat grafik perkembanganmu dari waktu ke waktu.
          </p>
          {authMessage && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {authMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleGoogleSignInClick()}
              disabled={isSigningIn}
              className="btn-gold-hover inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-[#140E05] shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSigningIn ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isSigningIn ? 'Menghubungkan...' : 'Masuk dengan Google'}
              </span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center gap-3 rounded-2xl border border-amber-400/15 bg-[#0D1433]/80 p-8 text-sm text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
        <span>Memuat grafik statistik belajar dari Cloud Firestore...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner sinkronisasi bila ada progres lokal tambahan */}
      {(missingLocalIds.length > 0 || syncMessage) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>
              {syncMessage ||
                `Ditemukan ${missingLocalIds.length} misi selesai di perangkat ini yang siap disinkronkan ke riwayat Firestore.`}
            </span>
          </div>
          {missingLocalIds.length > 0 && (
            <button
              type="button"
              onClick={() => void handleSyncLocalProgress(false)}
              disabled={isSyncingLocal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 font-bold text-[#052016] transition hover:bg-emerald-300 disabled:opacity-60"
            >
              {isSyncingLocal ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Sinkronkan Sekarang</span>
            </button>
          )}
        </div>
      )}

      {/* 4 Kartu Ringkasan KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-400/25 bg-[#0F1638]/90 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
            <span>Kata Arab Dikuasai</span>
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white tabular-nums">
            {stats.wordsMastered}
            <span className="ml-1.5 text-sm font-medium text-slate-400">
              / {totalAvailableWords} kata
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Dari {stats.missionsMastered} / {totalAvailableChallenges} misi selesai
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-400/25 bg-[#0F1638]/90 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
            <span>Akurasi Jawaban</span>
            <Target className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white tabular-nums">
            {stats.accuracyPct}%
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {stats.correctAttempts} benar dari {stats.totalAttempts} percobaan tercatat
          </p>
        </div>

        <div className="rounded-2xl border border-purple-400/25 bg-[#0F1638]/90 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-purple-300">
            <span>Koin dari Riwayat Cloud</span>
            <Coins className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white tabular-nums">
            {stats.totalCoinsLogged}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Terverifikasi di koleksi Firestore
          </p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#0F1638]/90 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-300">
            <span>Tingkat Penguasaan</span>
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-display mt-2 text-3xl font-bold text-white tabular-nums">
            {Math.round(
              (stats.missionsMastered / Math.max(1, totalAvailableChallenges)) * 100
            )}
            %
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Total cakupan kurikulum 3 dunia
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-amber-400/20 bg-[#0D1433]/85 p-10 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-amber-300/80" aria-hidden="true" />
          <h3 className="font-display mt-3 text-xl font-bold text-white">
            Belum Ada Aktivitas Belajar Tercatat
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
            Mulai petualanganmu di Peta Level dan selesaikan misi bahasa Arab pertama. Setiap kata yang kamu kuasai akan langsung muncul di grafik ini secara real-time!
          </p>
          <button
            type="button"
            onClick={onBackToMap}
            className="btn-gold-hover mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-[#140E05]"
          >
            Mulai Bermain di Peta Level
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Grafik 1: Kurva Kata Dikuasai Seiring Waktu (AreaChart) */}
          <section className="rounded-2xl border border-amber-400/20 bg-[#0D1433]/90 p-6 shadow-xl lg:col-span-7">
            <div className="mb-4">
              <h3 className="font-display text-lg font-bold text-white">
                Perkembangan Kosakata Arab Seiring Waktu
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Pertumbuhan kumulatif jumlah kata Arab yang dikuasai berdasarkan catatan waktu Firestore.
              </p>
            </div>

            <div className="h-[290px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.timelineData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="goldWordsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="purpleMissionsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A855F7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#A855F7" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="stepLabel"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    stroke="rgba(255,255,255,0.15)"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    stroke="rgba(255,255,255,0.15)"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload as TimelinePoint;
                      return (
                        <div className="rounded-xl border border-amber-400/40 bg-[#080D24]/95 p-3 text-xs shadow-2xl">
                          <p className="font-semibold text-amber-200">{item.fullTimeLabel}</p>
                          <p className="mt-0.5 text-slate-400">{item.worldLabel}</p>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic-amiri mt-1.5 text-right text-base font-bold text-white"
                          >
                            {item.arabicTerm}
                          </p>
                          <div className="mt-2 space-y-0.5 border-t border-white/10 pt-1.5 tabular-nums">
                            <p className="text-amber-300">
                              Total Kata Dikuasai: <strong>{item.kataDikuasai}</strong>
                            </p>
                            <p className="text-purple-300">
                              Misi Selesai: <strong>{item.misiSelesai}</strong>
                            </p>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
                  <Area
                    type="monotone"
                    dataKey="kataDikuasai"
                    name="Kata Arab Dikuasai"
                    stroke="#FBBF24"
                    strokeWidth={2.5}
                    fill="url(#goldWordsGradient)"
                    activeDot={{ r: 5, fill: '#FDE68A' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="misiSelesai"
                    name="Misi Selesai"
                    stroke="#C084FC"
                    strokeWidth={2}
                    fill="url(#purpleMissionsGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Grafik 2: Penguasaan per Kategori Misi (BarChart) */}
          <section className="rounded-2xl border border-purple-400/20 bg-[#0D1433]/90 p-6 shadow-xl lg:col-span-5">
            <div className="mb-4">
              <h3 className="font-display text-lg font-bold text-white">
                Penguasaan per Kategori Misi
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Perbandingan misi yang dikuasai, target kurikulum, dan percobaan latihan ulang.
              </p>
            </div>

            <div className="h-[290px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.categoryData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="kategori"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    stroke="rgba(255,255,255,0.15)"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    stroke="rgba(255,255,255,0.15)"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080D24',
                      border: '1px solid rgba(251, 191, 36, 0.35)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="dikuasai"
                    name="Misi Dikuasai"
                    fill="#34D399"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="targetMisi"
                    name="Target Misi"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="latihanUlang"
                    name="Latihan Ulang"
                    fill="#FB7185"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Daftar Kosakata Arab Terbaru dari Firestore */}
          <section className="rounded-2xl border border-amber-400/15 bg-[#0D1433]/85 p-6 shadow-xl lg:col-span-12">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Kosakata &amp; Kalimat Arab Terbaru yang Dikuasai
                </h3>
                <p className="text-xs text-slate-400">
                  Diambil langsung dari catatan peristiwa belajar di Firestore.
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-300">
                {stats.missionsMastered} Ungkapan Unik Tercatat
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {stats.recentMastered.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#080D24]/90 p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Dunia {ev.levelId}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      +{ev.wordsCount} kata
                    </span>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-amiri mt-2 text-right text-lg font-bold text-amber-200"
                  >
                    {ev.arabicTerm}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {CHALLENGE_TYPE_LABELS[ev.challengeType]} · {formatDateTimeFull(ev.createdAtMs)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
