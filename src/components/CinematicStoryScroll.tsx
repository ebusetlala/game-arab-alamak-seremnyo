import React, { useState } from 'react';
import { ArrowRight, ScrollText } from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { CHARACTERS } from '../data/gameData';
import { WorldLevel } from '../types/game';

interface CinematicStoryScrollProps {
  level: WorldLevel;
  customAssets: Partial<Record<AssetKey, string>>;
  onContinue: () => void;
  progressDurationSec?: number;
}

export const CinematicStoryScroll: React.FC<CinematicStoryScrollProps> = ({
  level,
  customAssets,
  onContinue,
  progressDurationSec = 7.7,
}) => {
  const [guideImgFailed, setGuideImgFailed] = useState(false);

  const guideId = level.cinematicHook?.guideId ?? 'aisyah';
  const guideProfile = CHARACTERS[guideId];
  const guideUrl = resolveAssetUrl(guideId as AssetKey, customAssets);
  const arabicHook = level.cinematicHook?.arabicHook ?? level.arabicTitle;
  const storyHook = level.cinematicHook?.storyHook ?? level.description;

  return (
    <div className="w-full max-w-2xl">
      {/* Batang Gulungan Atas dengan Penutup Emas */}
      <div
        aria-hidden="true"
        className="animate-story-scroll-rod-top mx-auto flex items-center justify-between px-1"
      >
        <div className="h-6 w-3.5 rounded-l-md border-r border-amber-300/40 bg-gradient-to-b from-[#7C4C1B] to-[#3B220B] shadow-md" />
        <div className="h-4 w-1.5 bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
        <div className="h-4 flex-1 bg-gradient-to-b from-[#E5B66E] via-[#A97532] to-[#5E3A14] shadow-lg" />
        <div className="h-4 w-1.5 bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
        <div className="h-6 w-3.5 rounded-r-md border-l border-amber-300/40 bg-gradient-to-b from-[#7C4C1B] to-[#3B220B] shadow-md" />
      </div>

      {/* Lembar Perkamen dengan Animasi Unfurl Lambat & Dramatis */}
      <div className="animate-story-scroll-unfurl parchment-surface relative mx-2 overflow-hidden border-x-2 border-[#A67C46] px-6 py-6 text-[#2B1D11] sm:px-8 sm:py-7">
        {/* Bayangan lipatan gulungan atas dan bawah */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#8A5A2B]/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#8A5A2B]/25 to-transparent"
        />

        {/* Konten Teks Pengantar Cerita yang muncul bertahap setelah gulungan terbuka */}
        <div
          className="animate-story-scroll-ink flex flex-col gap-5 sm:flex-row sm:items-center"
          style={{ animationDelay: '0.88s' }}
        >
          {/* Potret Pemandu Dunia */}
          <div className="mx-auto flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#A67C46]/55 bg-[#2A1B0C]/10 p-1.5 shadow-inner sm:mx-0 sm:h-28 sm:w-28">
            {!guideImgFailed ? (
              <img
                src={guideUrl}
                alt={guideProfile.name}
                referrerPolicy="no-referrer"
                onError={() => setGuideImgFailed(true)}
                className="h-full w-full object-contain drop-shadow"
              />
            ) : (
              <ScrollText className="h-10 w-10 text-[#7A5226]" aria-hidden="true" />
            )}
          </div>

          {/* Teks Judul & Pengait Narasi */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="text-xs font-bold tracking-wide text-[#7A4B1A]">
              Pemandu Misi: {guideProfile.name} · {level.challenges.length} Tantangan
            </div>

            <p
              lang="ar"
              dir="rtl"
              className="font-arabic mt-1 text-right text-xl font-bold text-[#6E3B08] sm:text-2xl"
            >
              {level.arabicTitle}
            </p>

            <h1
              id="cinematic-world-title"
              className="font-display text-2xl font-bold text-[#221409] sm:text-3xl"
            >
              {level.title}
            </h1>

            <p
              lang="ar"
              dir="rtl"
              className="font-arabic-naskh mt-2 text-right text-base font-bold text-[#8A440F]"
            >
              {arabicHook}
            </p>

            <p
              className="animate-story-scroll-ink mt-2 text-sm leading-relaxed text-[#462E18]"
              style={{ animationDelay: '1.18s' }}
            >
              {storyHook}
            </p>
          </div>
        </div>

        {/* Baris Kontrol & Indikator Transisi */}
        <div
          className="animate-story-scroll-ink mt-6 flex flex-col gap-3 border-t border-[#A67C46]/35 pt-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ animationDelay: '1.38s' }}
        >
          <span className="text-xs font-medium text-[#6B4A28]">
            Memasuki papan misi dalam beberapa detik...
          </span>

          <button
            type="button"
            onClick={onContinue}
            className="btn-gold-hover inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#7C4711] px-5 py-2.5 text-sm font-bold text-amber-50 shadow-md transition-colors hover:bg-[#5E340A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4711]"
          >
            <span>Masuk ke Papan Misi</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Garis Progres Transisi Otomatis */}
        <div
          aria-hidden="true"
          className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#B9925B]/35"
        >
          <div
            className="animate-cinematic-progress h-full w-full bg-[#8A440F]"
            style={{ animationDuration: `${progressDurationSec}s` }}
          />
        </div>
      </div>

      {/* Batang Gulungan Bawah yang Ikut Turun Membuka */}
      <div
        aria-hidden="true"
        className="animate-story-scroll-rod-bottom mx-auto flex items-center justify-between px-1"
      >
        <div className="h-6 w-3.5 rounded-l-md border-r border-amber-300/40 bg-gradient-to-b from-[#7C4C1B] to-[#3B220B] shadow-md" />
        <div className="h-4 w-1.5 bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
        <div className="h-4 flex-1 bg-gradient-to-b from-[#E5B66E] via-[#A97532] to-[#5E3A14] shadow-lg" />
        <div className="h-4 w-1.5 bg-gradient-to-b from-[#FDE68A] to-[#B45309]" />
        <div className="h-6 w-3.5 rounded-r-md border-l border-amber-300/40 bg-gradient-to-b from-[#7C4C1B] to-[#3B220B] shadow-md" />
      </div>
    </div>
  );
};
