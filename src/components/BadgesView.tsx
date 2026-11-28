import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  BarChart3,
  BookOpen,
  Castle,
  CheckCircle2,
  Flame,
  Headphones,
  Lock,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
} from 'lucide-react';
import { AssetKey } from '../config/assets';
import { BADGE_DEFINITIONS, WORLD_LEVELS } from '../data/gameData';
import { BadgeDefinition, PlayerProgress } from '../types/game';
import { stopSpeech } from '../utils/audio';
import { AudioLibraryView } from './AudioLibraryView';
import { ProgressStatisticsView } from './ProgressStatisticsView';

interface BadgesViewProps {
  progress: PlayerProgress;
  customAssets: Partial<Record<AssetKey, string>>;
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onBackToMap: () => void;
  onResetProgress: () => void;
}

function renderBadgeIcon(iconType: BadgeDefinition['iconType'], unlocked: boolean) {
  const cls = `h-8 w-8 ${unlocked ? 'text-amber-300' : 'text-slate-500'}`;
  switch (iconType) {
    case 'palace':
      return <Castle className={cls} aria-hidden="true" />;
    case 'library':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'forest':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'lantern':
      return <Flame className={cls} aria-hidden="true" />;
    case 'scroll':
      return <ScrollText className={cls} aria-hidden="true" />;
    case 'stars':
      return <Star className={cls} aria-hidden="true" />;
  }
}

export const BadgesView: React.FC<BadgesViewProps> = ({
  progress,
  customAssets,
  user,
  authReady,
  onSignIn,
  onBackToMap,
  onResetProgress,
}) => {
  const [activeTab, setActiveTab] = useState<'badges' | 'soundLibrary' | 'stats'>('badges');

  const unlockedCount = progress.unlockedBadges.length;
  const totalAudioClips = WORLD_LEVELS.reduce((sum, lvl) => sum + lvl.challenges.length, 0);
  const unlockedAudioClips = WORLD_LEVELS.reduce(
    (sum, lvl) => sum + (progress.levels[lvl.id]?.completed ? lvl.challenges.length : 0),
    0
  );

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-amber-400/15 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>Ruang Penghargaan, Pustaka Audio &amp; Statistik</span>
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold text-white text-balance sm:text-4xl">
            {activeTab === 'badges'
              ? 'Koleksi Badge Penghargaan'
              : activeTab === 'soundLibrary'
                ? 'Pustaka Suara Penjelajah'
                : 'Statistik Progres Belajar'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            {activeTab === 'badges'
              ? 'Kumpulkan seluruh lencana kehormatan dengan menaklukkan tiga dunia malam dan menyelesaikan misi sorotan lentera serta gulungan perkamen.'
              : activeTab === 'soundLibrary'
                ? 'Dengarkan kembali potongan narasi cerita dan dialog bahasa Arab dari setiap level yang telah berhasil kamu selesaikan.'
                : 'Pantau perkembangan penguasaan kosakata Arab, akurasi latihan, dan riwayat belajarmu dari data Cloud Firestore.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm font-semibold text-amber-200 tabular-nums">
            {activeTab === 'badges'
              ? `Badge: ${unlockedCount} / ${BADGE_DEFINITIONS.length}`
              : activeTab === 'soundLibrary'
                ? `Rekaman Terbuka: ${unlockedAudioClips} / ${totalAudioClips}`
                : `Koin: ${progress.coins}`}
          </span>
          <button
            type="button"
            onClick={onBackToMap}
            className="cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-[#140E05] transition-colors hover:bg-amber-300"
          >
            Kembali ke Peta Level
          </button>
        </div>
      </div>

      {/* Tab Switcher: Koleksi Badge vs Pustaka Suara vs Statistik Progres */}
      <div
        role="tablist"
        aria-label="Pilih koleksi penghargaan, pustaka suara, atau statistik progres"
        className="mb-8 flex flex-wrap gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'badges'}
          onClick={() => setActiveTab('badges')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
            activeTab === 'badges'
              ? 'border-amber-300 bg-amber-400/20 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.22)]'
              : 'border-white/10 bg-[#0D1433] text-slate-300 hover:border-amber-400/35 hover:text-white'
          }`}
        >
          <Award className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <span>Badge Penghargaan ({unlockedCount}/{BADGE_DEFINITIONS.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'soundLibrary'}
          onClick={() => setActiveTab('soundLibrary')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
            activeTab === 'soundLibrary'
              ? 'border-purple-300 bg-purple-500/25 text-purple-100 shadow-[0_0_20px_rgba(168,85,247,0.28)]'
              : 'border-white/10 bg-[#0D1433] text-slate-300 hover:border-purple-400/35 hover:text-white'
          }`}
        >
          <Headphones className="h-4 w-4 text-purple-300" aria-hidden="true" />
          <span>Pustaka Suara ({unlockedAudioClips}/{totalAudioClips})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'stats'}
          onClick={() => setActiveTab('stats')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
            activeTab === 'stats'
              ? 'border-emerald-300 bg-emerald-500/20 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
              : 'border-white/10 bg-[#0D1433] text-slate-300 hover:border-emerald-400/35 hover:text-white'
          }`}
        >
          <BarChart3 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          <span>Statistik Progres</span>
        </button>
      </div>

      {activeTab === 'badges' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const isUnlocked = progress.unlockedBadges.includes(badge.id);

            return (
              <article
                key={badge.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                  isUnlocked
                    ? 'border-amber-400/45 bg-gradient-to-b from-[#17214C] to-[#101738] shadow-lg'
                    : 'border-white/10 bg-[#0B1028]/80 opacity-80'
                }`}
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-2xl border ${
                        isUnlocked
                          ? 'border-amber-300/45 bg-amber-400/15 shadow-[0_0_24px_rgba(245,158,11,0.25)]'
                          : 'border-white/10 bg-[#141B3B]'
                      }`}
                    >
                      {renderBadgeIcon(badge.iconType, isUnlocked)}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isUnlocked ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Diraih</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Terkunci</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div
                    lang="ar"
                    dir="rtl"
                    className={`font-arabic text-right text-lg font-bold ${
                      isUnlocked ? 'text-amber-200' : 'text-slate-500'
                    }`}
                  >
                    {badge.arabicTitle}
                  </div>
                  <h2 className="font-display mt-0.5 text-xl font-bold text-white">
                    {badge.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {badge.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-3 text-xs font-medium text-amber-300/90">
                  Syarat: {badge.requirementLabel}
                </div>
              </article>
            );
          })}
        </div>
      ) : activeTab === 'soundLibrary' ? (
        <AudioLibraryView
          progress={progress}
          customAssets={customAssets}
          onBackToMap={onBackToMap}
        />
      ) : (
        <ProgressStatisticsView
          progress={progress}
          user={user}
          authReady={authReady}
          onSignIn={onSignIn}
          onBackToMap={onBackToMap}
        />
      )}

      <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
        <p className="text-xs text-slate-400">
          Progres bintang, koin, badge, dan Pustaka Suara tersimpan otomatis di browser Anda.
        </p>
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onResetProgress();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-900/50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Progres</span>
        </button>
      </div>
    </main>
  );
};
