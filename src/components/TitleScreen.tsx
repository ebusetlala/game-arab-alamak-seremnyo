import React from 'react';
import { Award, Check, Compass, Flame, Play, TrendingUp } from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { CHARACTERS } from '../data/gameData';
import { CharacterId } from '../types/game';
import {
  ChallengeStreakSnapshot,
  formatStreakMultiplier,
  getStreakMultiplier,
  MAX_STREAK_MULTIPLIER_DAYS,
} from '../utils/streak';

interface TitleScreenProps {
  onStartAdventure: () => void;
  onOpenBadges: () => void;
  customAssets: Partial<Record<AssetKey, string>>;
  totalStars: number;
  coins: number;
  streakSnapshot: ChallengeStreakSnapshot;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartAdventure,
  onOpenBadges,
  customAssets,
  totalStars,
  coins,
  streakSnapshot,
}) => {
  const teamOrder: CharacterId[] = ['aisyah', 'kareem', 'shameem', 'fox'];
  const { streakDays, completedToday, multiplier, multiplierLabel, recentDays } =
    streakSnapshot;
  const nextMultiplierLabel = formatStreakMultiplier(
    getStreakMultiplier(streakDays + 1)
  );
  const isMaxMultiplier = streakDays >= MAX_STREAK_MULTIPLIER_DAYS;

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Split 2 Kolom Seimbang */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Kolom Kiri: Narasi & CTA Utama */}
        <div className="flex flex-col justify-center space-y-6 lg:col-span-5">
          <div className="text-xs font-semibold tracking-wide text-amber-300/90">
            Petualangan Misteri Bahasa Arab · 3 Dunia Fantasi
          </div>

          <h1 className="font-display text-4xl font-bold leading-tight text-white text-balance sm:text-5xl">
            Singkap Rahasia Malam Bersama Tim Penjelajah
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300">
            Pecahkan teka-teki kosakata Arab berharakat, susun gulungan perkamen kuno untuk membuka
            gerbang batu, dan jelajahi tiga dunia magis bersama Aisyah, Kareem, Shameem, dan Najm
            si Rubah Magis.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onStartAdventure}
              className="btn-gold-hover inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-[#140E05] shadow-[0_8px_28px_rgba(245,158,11,0.38)] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span className="whitespace-nowrap">Mulai Petualangan</span>
            </button>

            <button
              type="button"
              onClick={onOpenBadges}
              className="btn-gold-hover inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300/35 bg-[#131B3E] px-5 py-3.5 text-sm font-semibold text-amber-100 hover:border-amber-300 hover:bg-[#1B2654]"
            >
              <Award className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span className="whitespace-nowrap">Koleksi Badge</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-400 tabular-nums">
            <span>Progres Anda: {totalStars} / 9 Bintang</span>
            <span aria-hidden="true">·</span>
            <span>{coins} Koin Terkumpul</span>
            <span aria-hidden="true">·</span>
            <span>Audio Pelafalan ar-SA</span>
          </div>
        </div>

        {/* Kolom Kanan: Ilustrasi Tim Petualang + Rubah Magis */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/25 bg-[#0D1433] shadow-2xl lg:col-span-7">
          <img
            src={resolveAssetUrl('teamIntro', customAssets)}
            alt="Tim Petualang Rahasia Malam: Aisyah, Kareem, dan Shameem di Perpustakaan Rune Kuno"
            referrerPolicy="no-referrer"
            className="h-full min-h-[300px] w-full object-cover object-center lg:h-full"
          />

          {/* Scrim gelap terukur agar teks tetap terbaca kontras */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B1E]/90 via-[#070B1E]/20 to-transparent"
          />

          {/* Maskot Rubah Magis mengapung di sudut kanan bawah ilustrasi */}
          <div className="pointer-events-none absolute right-3 bottom-3 flex items-end gap-2 sm:right-5 sm:bottom-4">
            <div className="hidden rounded-xl border border-amber-300/35 bg-[#090E26]/90 px-3 py-2 text-xs text-amber-100 backdrop-blur-md sm:block">
              <span className="font-semibold text-amber-300">Najm:</span> Ayo temukan rahasia
              malam ini!
            </div>
            <img
              src={resolveAssetUrl('fox', customAssets)}
              alt="Najm si Rubah Magis"
              referrerPolicy="no-referrer"
              className="animate-fox-idle h-24 w-24 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] sm:h-32 sm:w-32"
            />
          </div>

          <div className="absolute bottom-4 left-5 flex items-center gap-2 text-xs font-medium text-amber-200/90">
            <Compass className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Aisyah · Kareem · Shameem · Najm</span>
          </div>
        </div>
      </section>

      {/* Penghitung Streak Harian Visual & Pengali Hadiah Koin */}
      <section
        aria-labelledby="streak-heading"
        className="mt-8 rounded-2xl border border-amber-400/25 bg-[#101738] p-5 shadow-xl sm:p-6"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Zona 1: Angka Streak Konsekutif & Status Hari Ini */}
          <div className="flex items-center gap-4 lg:col-span-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-colors ${
                streakDays > 0
                  ? 'bg-gradient-to-br from-amber-400/25 to-orange-500/25 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.28)]'
                  : 'bg-[#17214E] text-slate-400'
              }`}
            >
              <Flame
                className={`h-7 w-7 ${streakDays > 0 ? 'fill-amber-400/40 text-amber-300' : ''}`}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="text-xs font-medium text-amber-200/85">
                Streak Tantangan Harian
              </div>
              <h2
                id="streak-heading"
                className="font-display text-2xl font-bold text-white tabular-nums"
              >
                {streakDays} Hari Beruntun
              </h2>
              <p
                className={`mt-0.5 flex items-center gap-1.5 text-xs font-medium ${
                  completedToday ? 'text-emerald-300' : 'text-slate-300'
                }`}
              >
                {completedToday ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Tantangan hari ini selesai — streak terjaga</span>
                  </>
                ) : (
                  <span>
                    {streakDays > 0
                      ? 'Selesaikan 1 tantangan hari ini untuk lanjutkan streak'
                      : 'Selesaikan 1 tantangan hari ini untuk memulai streak'}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Zona 2: Pelacak Visual 7 Hari Terakhir */}
          <div className="border-t border-white/10 pt-5 lg:col-span-5 lg:border-t-0 lg:border-x lg:px-6 lg:pt-0">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
              <span>Riwayat 7 Hari Terakhir</span>
              <span className="tabular-nums text-amber-200/90">
                Minimal 1 tantangan / hari
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center">
              {recentDays.map((day) => (
                <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
                  <div
                    aria-label={`${day.shortLabel}: ${
                      day.completed ? 'Selesai' : day.isToday ? 'Belum selesai hari ini' : 'Terlewat'
                    }`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-transform ${
                      day.completed
                        ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-[#1A1206] shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                        : day.isToday
                          ? 'border border-dashed border-amber-300/70 bg-[#17214E] text-amber-200'
                          : 'bg-[#151D43] text-slate-500'
                    }`}
                  >
                    {day.completed ? (
                      <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
                    ) : day.isToday ? (
                      <Flame className="h-4 w-4 text-amber-300/80" aria-hidden="true" />
                    ) : (
                      <span aria-hidden="true">·</span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] leading-none ${
                      day.isToday
                        ? 'font-semibold text-amber-200'
                        : day.completed
                          ? 'text-slate-200'
                          : 'text-slate-500'
                    }`}
                  >
                    {day.shortLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Zona 3: Pengali Hadiah Koin Harian */}
          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-5 lg:col-span-3 lg:border-t-0 lg:pt-0">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-amber-200/85">
                <TrendingUp className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span>Pengali Koin Harian</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-amber-300 tabular-nums">
                  {multiplierLabel}
                </span>
                <span className="text-xs font-medium text-slate-300">
                  {multiplier > 1 ? 'Aktif' : 'Standar'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400 tabular-nums">
                {isMaxMultiplier
                  ? 'Pengali maksimum 2.0x tercapai!'
                  : `Berikutnya ${nextMultiplierLabel} saat streak ${streakDays + 1} hari`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Strip Profil 4 Anggota Tim Petualang */}
      <section className="mt-12 border-t border-amber-400/15 pt-10" aria-labelledby="team-heading">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="team-heading" className="font-display text-2xl font-bold text-white">
              Kenali Tim Penjelajah Anda
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Setiap anggota memiliki peran khusus dalam memecahkan misteri bahasa Arab.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teamOrder.map((id) => {
            const char = CHARACTERS[id];
            const assetKey = id as AssetKey;
            return (
              <article
                key={id}
                className="flex flex-col justify-between rounded-2xl border border-amber-400/15 bg-[#101738] p-5 transition-colors hover:border-amber-400/35"
              >
                <div>
                  <div className="mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#1A2454] to-[#0B1028] p-3">
                    <img
                      src={resolveAssetUrl(assetKey, customAssets)}
                      alt={char.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.65)] ${
                        id === 'fox' ? 'animate-fox-idle' : ''
                      }`}
                    />
                  </div>
                  <div className="text-xs font-semibold text-amber-300/90">{char.roleTitle}</div>
                  <h3 className="font-display mt-0.5 text-xl font-bold text-white">{char.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{char.description}</p>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3 text-xs font-medium text-purple-200">
                  Keahlian: {char.specialty}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
