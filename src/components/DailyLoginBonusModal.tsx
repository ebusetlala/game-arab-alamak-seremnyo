import React, { useEffect, useState } from 'react';
import { Coins, Flame, Gift, Sparkles, X } from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { playSfx } from '../utils/audio';
import { triggerFoxGoldStarsBurst } from '../utils/celebration';
import { applyStreakMultiplier, ChallengeStreakSnapshot } from '../utils/streak';

interface DailyLoginBonusModalProps {
  isOpen: boolean;
  streakSnapshot: ChallengeStreakSnapshot;
  todayLabel: string;
  customAssets: Partial<Record<AssetKey, string>>;
  soundEnabled: boolean;
  onClaim: (rewardCoins: number) => void;
  onClose: () => void;
}

const DAILY_COIN_POOL = [35, 50, 75, 100, 125, 150];

function pickDistinctBaseValues(): [number, number, number] {
  const pool = [...DAILY_COIN_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool[0], pool[1], pool[2]];
}

const CHEST_TITLES = ['Lentera Pertama', 'Lentera Kedua', 'Lentera Ketiga'] as const;

export const DailyLoginBonusModal: React.FC<DailyLoginBonusModalProps> = ({
  isOpen,
  streakSnapshot,
  todayLabel,
  customAssets,
  soundEnabled,
  onClaim,
  onClose,
}) => {
  const [baseValues, setBaseValues] = useState<[number, number, number]>(() =>
    pickDistinctBaseValues()
  );
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [claimedCoins, setClaimedCoins] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setBaseValues(pickDistinctBaseValues());
    setPickedIndex(null);
    setClaimedCoins(null);
    setImgFailed(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { streakDays, multiplier, multiplierLabel } = streakSnapshot;
  const hasMultiplier = multiplier > 1;
  const isClaimed = claimedCoins !== null && pickedIndex !== null;
  const foxAssetUrl = resolveAssetUrl(isClaimed ? 'foxHappy' : 'fox', customAssets);

  const minReward = applyStreakMultiplier(35, multiplier);
  const maxReward = applyStreakMultiplier(150, multiplier);

  const handleRevealChest = (index: number) => {
    if (isClaimed) return;
    const baseAmount = baseValues[index];
    const finalAmount = applyStreakMultiplier(baseAmount, multiplier);
    setPickedIndex(index);
    setClaimedCoins(finalAmount);

    playSfx('crystal', soundEnabled);
    window.setTimeout(() => {
      playSfx('coin', soundEnabled);
    }, 180);
    triggerFoxGoldStarsBurst();
    onClaim(finalAmount);
  };

  const handleRandomDraw = () => {
    if (isClaimed) {
      onClose();
      return;
    }
    const randomIndex = Math.floor(Math.random() * 3);
    handleRevealChest(randomIndex);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-bonus-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#040714]/82 p-4 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-amber-400/35 bg-[#0C1330] p-6 text-[#F4EFE6] shadow-[0_28px_72px_rgba(2,5,18,0.88)] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal bonus harian"
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#141D47] text-slate-300 transition-colors hover:border-amber-400/45 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Metadata ringkas bersih tanpa kapsul pill */}
        <div className="flex flex-wrap items-center gap-2 pr-10 text-xs font-medium text-amber-200/85">
          <span>Hadiah Masuk Harian</span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Flame
              className={`h-3.5 w-3.5 ${
                streakDays > 0 ? 'text-amber-400' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>
              Streak {streakDays} Hari ({multiplierLabel})
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-500">
            ·
          </span>
          <span>{todayLabel}</span>
        </div>

        {/* Ilustrasi Najm si Rubah & Salam Pembuka Arab */}
        <div className="mt-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-400/30 bg-gradient-to-b from-[#172152] to-[#0B102B] p-2">
            {!imgFailed ? (
              <img
                src={foxAssetUrl}
                alt="Najm si Rubah membawa hadiah koin harian"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-full w-full object-contain ${
                  isClaimed ? 'animate-fox-happy' : 'animate-fox-idle'
                }`}
              />
            ) : (
              <Coins className="h-10 w-10 text-amber-300" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic text-xl font-bold text-amber-300 sm:text-2xl"
            >
              {isClaimed ? 'مَبْرُوكٌ! هَدِيَّةُ اليَوْمِ' : 'أَهْلًا بِكَ فِي رِحْلَةِ اليَوْمِ'}
            </p>
            <h2
              id="daily-bonus-title"
              className="font-display mt-0.5 text-xl font-bold tracking-wide text-white sm:text-2xl"
            >
              {isClaimed ? `+${claimedCoins} Koin Emas Diraih!` : 'Bonus Harian Kerajaan Malam'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {isClaimed
                ? hasMultiplier
                  ? `Pengali streak ${multiplierLabel} dari ${streakDays} hari beruntun diterapkan pada hadiahmu!`
                  : 'Koin hadiahmu langsung tersimpan. Selesaikan minimal 1 misi hari ini agar pengali besok naik menjadi 1.2x!'
                : hasMultiplier
                  ? `Pengali streak ${multiplierLabel} aktif! Pilih lentera untuk hadiah acak ${minReward} hingga ${maxReward} koin.`
                  : `Pilih salah satu dari tiga lentera harta di bawah ini untuk membuka hadiah koin acak ${minReward} hingga ${maxReward} koin.`}
            </p>
          </div>
        </div>

        {/* 3 Pilihan Lentera Harta Acak */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {CHEST_TITLES.map((title, idx) => {
            const baseValue = baseValues[idx];
            const finalValue = applyStreakMultiplier(baseValue, multiplier);
            const isPicked = pickedIndex === idx;
            const isOtherRevealed = isClaimed && !isPicked;

            return (
              <button
                key={title}
                type="button"
                disabled={isClaimed}
                onClick={() => handleRevealChest(idx)}
                aria-label={
                  isClaimed
                    ? `${title}: ${finalValue} Koin${isPicked ? ' (Terpilih)' : ''}`
                    : `Buka ${title}`
                }
                className={`group flex min-h-[120px] flex-col items-center justify-center rounded-xl border p-3 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isPicked
                    ? 'scale-[1.03] border-amber-300 bg-gradient-to-b from-amber-500/25 to-amber-900/35 shadow-[0_0_26px_rgba(251,191,36,0.38)]'
                    : isOtherRevealed
                      ? 'border-white/10 bg-[#0A1026]/80 opacity-65'
                      : 'cursor-pointer border-amber-400/25 bg-[#121B42] hover:-translate-y-0.5 hover:border-amber-300/75 hover:bg-[#192559]'
                }`}
              >
                {isClaimed ? (
                  <>
                    <div
                      className={`mb-1.5 flex h-10 w-10 items-center justify-center rounded-lg ${
                        isPicked
                          ? 'bg-amber-400/25 text-amber-300'
                          : 'bg-slate-800/70 text-slate-400'
                      }`}
                    >
                      <Coins className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`text-lg font-bold tabular-nums ${
                        isPicked ? 'text-amber-200' : 'text-slate-300'
                      }`}
                    >
                      +{finalValue}
                    </span>
                    {hasMultiplier ? (
                      <span
                        className={`mt-0.5 text-[10px] font-medium tabular-nums ${
                          isPicked ? 'text-amber-100/85' : 'text-slate-400'
                        }`}
                      >
                        {baseValue} × {multiplierLabel}
                      </span>
                    ) : null}
                    <span
                      className={`mt-0.5 text-[11px] font-semibold ${
                        isPicked ? 'text-emerald-300' : 'text-slate-400'
                      }`}
                    >
                      {isPicked ? 'Hadiahmu' : 'Koin'}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border border-amber-400/25 bg-[#1B265E] text-amber-300 transition-transform duration-150 group-hover:scale-105">
                      <Gift className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-amber-100">
                      {title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      {hasMultiplier ? `Bonus ${multiplierLabel}` : 'Ketuk buka'}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Baris Aksi Tunggal */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          {!isClaimed ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-transparent px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                Nanti Saja
              </button>
              <button
                type="button"
                onClick={handleRandomDraw}
                className="btn-gold-hover inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-2.5 text-sm font-bold text-[#1A1206] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Buka Hadiah Acak</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="btn-gold-hover ml-auto inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-2.5 text-sm font-bold text-[#1A1206] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:w-auto"
            >
              <Coins className="h-4 w-4" aria-hidden="true" />
              <span>Lanjutkan Petualangan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
