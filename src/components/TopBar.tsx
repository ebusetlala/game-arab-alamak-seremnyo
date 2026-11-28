import React from 'react';
import { Coins, Star, Volume2, VolumeX } from 'lucide-react';
import { FloatingReward, GameScreen } from '../types/game';

interface TopBarProps {
  currentScreen: GameScreen;
  onNavigate: (screen: GameScreen) => void;
  onOpenAssets: () => void;
  coins: number;
  totalStars: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  floatingRewards: FloatingReward[];
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  onNavigate,
  onOpenAssets,
  coins,
  totalStars,
  soundEnabled,
  onToggleSound,
  floatingRewards,
}) => {
  const navItems: { id: GameScreen; label: string }[] = [
    { id: 'TITLE_MENU', label: 'Beranda' },
    { id: 'LEVEL_SELECT', label: 'Peta Level' },
    { id: 'BADGES', label: 'Koleksi Badge' },
    { id: 'LEADERBOARD', label: 'Papan Skor' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-400/15 bg-[#070B1E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zona 1: Brand Title tunggal, satu baris */}
        <button
          type="button"
          onClick={() => onNavigate('TITLE_MENU')}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-left text-lg font-bold tracking-wide text-amber-200 transition-colors hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 sm:text-xl"
        >
          Rahasia Malam
        </button>

        {/* Zona 2: Tautan navigasi teks bersih tanpa kapsul */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-6 text-sm font-medium md:flex"
        >
          {navItems.map((item) => {
            const isActive =
              currentScreen === item.id ||
              (item.id === 'LEVEL_SELECT' && currentScreen === 'PLAYING');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 ${
                  isActive
                    ? 'border-amber-400 text-amber-200'
                    : 'border-transparent text-slate-300 hover:border-amber-400/40 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenAssets}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 text-purple-300 transition-colors hover:border-purple-400/60 hover:text-purple-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400"
          >
            Atur Gambar
          </button>
        </nav>

        {/* Zona 3: Penghitung Koin & Bintang + Tombol Suara */}
        <div className="relative flex shrink-0 items-center gap-3 sm:gap-4">
          {/* Animasi '+50' / '+100' melayang di atas penghitung koin */}
          <div className="pointer-events-none absolute -bottom-6 right-16 z-50 flex flex-col items-center">
            {floatingRewards.map((reward) => (
              <span
                key={reward.id}
                className="animate-coin-float whitespace-nowrap text-base font-bold text-amber-300 drop-shadow-[0_2px_8px_rgba(245,158,11,0.75)]"
              >
                +{reward.amount} Koin
              </span>
            ))}
          </div>

          <div
            data-tutorial="coins-counter"
            className="flex items-center gap-4 rounded-lg px-2 py-1 text-sm font-semibold tabular-nums"
            aria-label={`Koin: ${coins}, Bintang: ${totalStars} dari 9`}
          >
            <span className="flex items-center gap-1.5 whitespace-nowrap text-amber-300">
              <Coins className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>{coins}</span>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap text-amber-200">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>{totalStars}/9</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Matikan Efek Suara' : 'Aktifkan Efek Suara'}
            aria-label={soundEnabled ? 'Matikan Efek Suara' : 'Aktifkan Efek Suara'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-amber-400/25 bg-[#12193A] text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-[#192350] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Navigasi sekunder ringkas khusus layar kecil */}
      <div className="flex items-center justify-around border-t border-amber-400/10 px-2 py-2 text-xs font-medium md:hidden">
        {navItems.map((item) => {
          const isActive =
            currentScreen === item.id ||
            (item.id === 'LEVEL_SELECT' && currentScreen === 'PLAYING');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`cursor-pointer whitespace-nowrap px-2 py-1 ${
                isActive ? 'text-amber-300 underline underline-offset-4' : 'text-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenAssets}
          className="cursor-pointer whitespace-nowrap px-2 py-1 text-purple-300"
        >
          Atur Gambar
        </button>
      </div>
    </header>
  );
};
