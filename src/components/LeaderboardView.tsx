import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Award,
  CheckCircle2,
  Coins,
  Crown,
  Loader2,
  LogIn,
  LogOut,
  Medal,
  RefreshCw,
  Save,
  Sparkles,
  Star,
  Trophy,
  UserCheck,
} from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import {
  clampInt,
  computeLeaderboardScore,
  db,
  handleFirestoreError,
  LEADERBOARD_LIMITS,
  OperationType,
  sanitizeAvatarKey,
  sanitizeDisplayName,
} from '../firebase';
import {
  LeaderboardAvatarKey,
  LeaderboardEntry,
  PlayerProgress,
} from '../types/game';

interface LeaderboardViewProps {
  progress: PlayerProgress;
  totalStars: number;
  customAssets: Partial<Record<AssetKey, string>>;
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onBackToMap: () => void;
}

const AVATAR_CHOICES: { key: LeaderboardAvatarKey; label: string }[] = [
  { key: 'aisyah', label: 'Aisyah' },
  { key: 'kareem', label: 'Kareem' },
  { key: 'shameem', label: 'Shameem' },
  { key: 'fox', label: 'Rubah Najm' },
];

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  progress,
  totalStars,
  customAssets,
  user,
  authReady,
  onSignIn,
  onSignOut,
  onBackToMap,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [displayNameInput, setDisplayNameInput] = useState<string>(() =>
    sanitizeDisplayName(user?.displayName || 'Penjelajah Malam')
  );
  const [selectedAvatar, setSelectedAvatar] =
    useState<LeaderboardAvatarKey>('aisyah');
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);

  if (fatalError) {
    throw fatalError;
  }

  const localCoins = clampInt(progress.coins, 0, LEADERBOARD_LIMITS.COINS_MAX);
  const localStars = clampInt(totalStars, 0, LEADERBOARD_LIMITS.STARS_MAX);
  const localBadges = clampInt(
    progress.unlockedBadges.length,
    0,
    LEADERBOARD_LIMITS.BADGES_MAX
  );
  const localScore = computeLeaderboardScore(
    localCoins,
    localStars,
    localBadges
  );

  // Sinkronkan nama default dari profil Google saat user baru masuk
  useEffect(() => {
    if (user && !hasLoadedProfile) {
      setDisplayNameInput(
        sanitizeDisplayName(user.displayName || 'Penjelajah Malam')
      );
    }
    if (!user) {
      setEntries([]);
      setHasLoadedProfile(false);
    }
  }, [user, hasLoadedProfile]);

  // Dengarkan daftar papan peringkat global secara real-time saat auth siap & pengguna login
  useEffect(() => {
    if (!authReady || !user) {
      setIsLoadingList(false);
      return;
    }

    setIsLoadingList(true);
    const leaderboardQuery = query(
      collection(db, 'leaderboard'),
      where('score', '>=', 0),
      orderBy('score', 'desc'),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      leaderboardQuery,
      (snapshot) => {
        const nextEntries: LeaderboardEntry[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const entry: LeaderboardEntry = {
            userId: String(data.userId || docSnap.id),
            displayName: sanitizeDisplayName(String(data.displayName || '')),
            avatarKey: sanitizeAvatarKey(String(data.avatarKey || 'aisyah')),
            coins: clampInt(Number(data.coins || 0), 0, LEADERBOARD_LIMITS.COINS_MAX),
            totalStars: clampInt(
              Number(data.totalStars || 0),
              0,
              LEADERBOARD_LIMITS.STARS_MAX
            ),
            badgeCount: clampInt(
              Number(data.badgeCount || 0),
              0,
              LEADERBOARD_LIMITS.BADGES_MAX
            ),
            score: clampInt(Number(data.score || 0), 0, LEADERBOARD_LIMITS.SCORE_MAX),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
          nextEntries.push(entry);

          if (entry.userId === user.uid && !hasLoadedProfile) {
            setDisplayNameInput(entry.displayName);
            setSelectedAvatar(entry.avatarKey);
            setHasLoadedProfile(true);
          }
        });

        setEntries(nextEntries);
        setIsLoadingList(false);
      },
      (error) => {
        setIsLoadingList(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'leaderboard');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, hasLoadedProfile]);

  const currentUserEntry = useMemo(
    () => (user ? entries.find((item) => item.userId === user.uid) : undefined),
    [entries, user]
  );

  const currentUserRank = useMemo(() => {
    if (!user) return null;
    const idx = entries.findIndex((item) => item.userId === user.uid);
    return idx >= 0 ? idx + 1 : null;
  }, [entries, user]);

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
          'Gagal masuk dengan akun Google. Pastikan pop-up browser diizinkan lalu coba lagi.'
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSaveScore = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) return;

    setSaveFeedback(null);
    setIsSaving(true);

    const docPath = `leaderboard/${user.uid}`;
    const docRef = doc(db, 'leaderboard', user.uid);
    const safeName = sanitizeDisplayName(displayNameInput);
    const safeAvatar = sanitizeAvatarKey(selectedAvatar);

    try {
      let exists = false;
      try {
        const snap = await getDoc(docRef);
        exists = snap.exists();
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, docPath);
      }

      if (!exists) {
        try {
          await setDoc(docRef, {
            userId: user.uid,
            displayName: safeName,
            avatarKey: safeAvatar,
            coins: localCoins,
            totalStars: localStars,
            badgeCount: localBadges,
            score: localScore,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, docPath);
        }
      } else {
        try {
          await updateDoc(docRef, {
            displayName: safeName,
            avatarKey: safeAvatar,
            coins: localCoins,
            totalStars: localStars,
            badgeCount: localBadges,
            score: localScore,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, docPath);
        }
      }

      setDisplayNameInput(safeName);
      setHasLoadedProfile(true);
      setSaveFeedback('Skor dan profil kamu berhasil diperbarui di papan peringkat global!');
    } catch (wrapped) {
      setFatalError(wrapped as Error);
    } finally {
      setIsSaving(false);
    }
  };

  const topThree = entries.slice(0, 3);

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Header Papan Peringkat */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-amber-400/15 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Ruang Kehormatan Penjelajah Global</span>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h1 className="font-display text-3xl font-bold text-white text-balance sm:text-4xl">
              Papan Skor Tertinggi
            </h1>
            <span
              dir="rtl"
              lang="ar"
              className="font-arabic-amiri text-2xl font-bold text-amber-300/90"
            >
              لَوْحَةُ الشَّرَفِ
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Bandingkan perolehan skor terbaikmu bersama para petualang bahasa Arab lainnya. Skor dihitung dari total koin, bintang dunia, dan lencana yang terkumpul.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user && (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#101736] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-400/40 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar Akun</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToMap}
            className="btn-gold-hover cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-[#140E05]"
          >
            Kembali ke Peta Level
          </button>
        </div>
      </div>

      {/* Ringkasan Skor Lokal Pemain + Form Profil Papan Skor */}
      <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kartu Statistik Lokal */}
        <div className="rounded-2xl border border-amber-400/25 bg-[#0F1638]/90 p-6 shadow-xl lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Catatan Petualanganmu Saat Ini
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-white tabular-nums">
                {localScore.toLocaleString('id-ID')} Poin
              </h2>
            </div>
            {currentUserRank && (
              <div className="rounded-xl border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 text-center">
                <p className="text-[11px] font-medium text-amber-200">Peringkat</p>
                <p className="font-display text-lg font-bold text-amber-300 tabular-nums">
                  #{currentUserRank}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-white/10 bg-[#0A102B] p-3">
              <Coins className="mx-auto h-4 w-4 text-amber-400" aria-hidden="true" />
              <p className="mt-1.5 text-lg font-bold text-amber-200 tabular-nums">
                {localCoins}
              </p>
              <p className="text-[11px] text-slate-400">Koin</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A102B] p-3">
              <Star className="mx-auto h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              <p className="mt-1.5 text-lg font-bold text-amber-200 tabular-nums">
                {localStars}/9
              </p>
              <p className="text-[11px] text-slate-400">Bintang</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A102B] p-3">
              <Award className="mx-auto h-4 w-4 text-purple-300" aria-hidden="true" />
              <p className="mt-1.5 text-lg font-bold text-purple-200 tabular-nums">
                {localBadges}/6
              </p>
              <p className="text-[11px] text-slate-400">Badge</p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Rumus skor: <span className="text-slate-200">Koin + (Bintang × 150) + (Badge × 100)</span>
          </p>
        </div>

        {/* Panel Auth / Pengiriman Skor ke Firestore */}
        <div className="rounded-2xl border border-purple-400/25 bg-[#0F1638]/90 p-6 shadow-xl lg:col-span-7">
          {!authReady ? (
            <div className="flex h-full min-h-[160px] items-center justify-center gap-3 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
              <span>Memeriksa status akun penjelajah...</span>
            </div>
          ) : !user ? (
            <div className="flex h-full flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Sinkronisasi Peringkat Global</span>
                </div>
                <h2 className="font-display mt-1 text-xl font-bold text-white">
                  Masuk dengan Google untuk Melihat &amp; Mengirim Skor
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Agar papan peringkat tetap aman dan adil, setiap skor global terhubung ke akun Google terverifikasi tanpa menampilkan alamat email pribadimu.
                </p>
                {authMessage && (
                  <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {authMessage}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => void handleGoogleSignInClick()}
                  disabled={isSigningIn}
                  className="btn-gold-hover inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3 text-sm font-bold text-[#140E05] shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSigningIn ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isSigningIn ? 'Menghubungkan Akun...' : 'Masuk dengan Google'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSaveScore(e)} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Akun Terhubung &amp; Siap Mengirim Skor</span>
                </div>
                {currentUserEntry && (
                  <span className="text-xs text-slate-400 tabular-nums">
                    Skor tercatat di server: {currentUserEntry.score.toLocaleString('id-ID')} pts
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="leaderboard-display-name"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Nama Tampilan Publik (maks. {LEADERBOARD_LIMITS.DISPLAY_NAME_MAX} karakter)
                  </label>
                  <input
                    id="leaderboard-display-name"
                    type="text"
                    maxLength={LEADERBOARD_LIMITS.DISPLAY_NAME_MAX}
                    required
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder="Masukkan nama penjelajah..."
                    className="mt-1.5 w-full rounded-xl border border-amber-400/25 bg-[#080D24] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-200">
                    Pilih Avatar Penjelajah
                  </span>
                  <div className="mt-1.5 grid grid-cols-4 gap-2">
                    {AVATAR_CHOICES.map((choice) => {
                      const active = selectedAvatar === choice.key;
                      return (
                        <button
                          key={choice.key}
                          type="button"
                          onClick={() => setSelectedAvatar(choice.key)}
                          title={choice.label}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 text-[11px] font-medium transition ${
                            active
                              ? 'border-amber-300 bg-amber-400/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.28)]'
                              : 'border-white/10 bg-[#080D24] text-slate-300 hover:border-amber-400/40'
                          }`}
                        >
                          <img
                            src={resolveAssetUrl(choice.key, customAssets)}
                            alt={choice.label}
                            className="h-8 w-8 rounded-lg object-contain"
                          />
                          <span className="truncate max-w-full">{choice.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-gold-hover inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2.5 text-sm font-bold text-[#140E05] shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : currentUserEntry ? (
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isSaving
                      ? 'Menyimpan...'
                      : currentUserEntry
                      ? 'Perbarui Skor Saya'
                      : 'Kirim Skor ke Papan Peringkat'}
                  </span>
                </button>

                {saveFeedback && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{saveFeedback}</span>
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Peringkat Global (Hanya ditampilkan saat pengguna terautentikasi) */}
      {user && (
        <section aria-label="Daftar Peringkat Global">
          {isLoadingList ? (
            <div className="flex min-h-[220px] items-center justify-center gap-3 rounded-2xl border border-amber-400/15 bg-[#0D1433]/80 p-8 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-amber-300" aria-hidden="true" />
              <span>Memuat daftar penjelajah terbaik dari seluruh negeri...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="rounded-2xl border border-amber-400/20 bg-[#0D1433]/80 p-10 text-center">
              <Trophy className="mx-auto h-10 w-10 text-amber-300/80" aria-hidden="true" />
              <h3 className="font-display mt-3 text-xl font-bold text-white">
                Papan Peringkat Masih Kosong
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
                Jadilah penjelajah pertama yang mencatatkan namanya di puncak daftar kehormatan! Klik tombol &ldquo;Kirim Skor ke Papan Peringkat&rdquo; di atas.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Podium 3 Besar */}
              {topThree.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {topThree.map((entry, index) => {
                    const rank = index + 1;
                    const isSelf = entry.userId === user.uid;
                    const medalStyle =
                      rank === 1
                        ? 'border-amber-300/60 bg-gradient-to-b from-amber-400/20 to-[#0F1638] shadow-[0_0_28px_rgba(245,158,11,0.2)]'
                        : rank === 2
                        ? 'border-slate-300/45 bg-gradient-to-b from-slate-300/12 to-[#0F1638]'
                        : 'border-orange-400/40 bg-gradient-to-b from-orange-400/12 to-[#0F1638]';

                    return (
                      <article
                        key={entry.userId}
                        style={{ animationDelay: `${index * 80}ms` }}
                        className={`animate-leaderboard-stagger relative rounded-2xl border p-5 transition ${medalStyle}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-200">
                            {rank === 1 ? (
                              <Crown className="h-5 w-5 text-amber-300" aria-hidden="true" />
                            ) : (
                              <Medal
                                className={`h-5 w-5 ${
                                  rank === 2 ? 'text-slate-200' : 'text-orange-300'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                            <span>Peringkat #{rank}</span>
                          </span>
                          {isSelf && (
                            <span className="text-xs font-bold text-emerald-300">
                              Kamu
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center gap-3.5">
                          <img
                            src={resolveAssetUrl(entry.avatarKey, customAssets)}
                            alt={entry.displayName}
                            className="h-14 w-14 rounded-xl border border-amber-400/25 bg-[#080D24] object-contain p-1"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-lg font-bold text-white">
                              {entry.displayName}
                            </h3>
                            <p className="mt-0.5 text-xl font-extrabold text-amber-300 tabular-nums">
                              {entry.score.toLocaleString('id-ID')} pts
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-300 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Coins className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                            {entry.coins} Koin
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {entry.totalStars}/9
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Award className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                            {entry.badgeCount}/6
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Daftar Lengkap 25 Besar */}
              <div className="overflow-hidden rounded-2xl border border-amber-400/20 bg-[#0D1433]/90 shadow-xl">
                <div className="border-b border-white/10 px-5 py-3.5 text-xs font-semibold text-amber-200">
                  Daftar 25 Penjelajah Teratas
                </div>
                <div className="divide-y divide-white/10">
                  {entries.map((entry, idx) => {
                    const rank = idx + 1;
                    const isSelf = entry.userId === user.uid;
                    return (
                      <div
                        key={entry.userId}
                        style={{ animationDelay: `${Math.min(idx, 18) * 55 + 90}ms` }}
                        className={`animate-leaderboard-stagger flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition ${
                          isSelf
                            ? 'bg-amber-400/12 ring-1 ring-inset ring-amber-400/35'
                            : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span
                            className={`w-8 text-center font-display text-base font-bold tabular-nums ${
                              rank === 1
                                ? 'text-amber-300'
                                : rank === 2
                                ? 'text-slate-200'
                                : rank === 3
                                ? 'text-orange-300'
                                : 'text-slate-400'
                            }`}
                          >
                            #{rank}
                          </span>
                          <img
                            src={resolveAssetUrl(entry.avatarKey, customAssets)}
                            alt={entry.displayName}
                            className="h-10 w-10 shrink-0 rounded-lg border border-white/15 bg-[#080D24] object-contain p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-white">
                                {entry.displayName}
                              </span>
                              {isSelf && (
                                <span className="text-xs font-bold text-emerald-300">
                                  (Kamu)
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-400 tabular-nums">
                              <span>{entry.coins} Koin</span>
                              <span>·</span>
                              <span>{entry.totalStars}/9 Bintang</span>
                              <span>·</span>
                              <span>{entry.badgeCount}/6 Badge</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right tabular-nums">
                          <p className="font-display text-lg font-bold text-amber-300">
                            {entry.score.toLocaleString('id-ID')}
                          </p>
                          <p className="text-[11px] text-slate-400">Total Skor</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
