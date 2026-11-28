import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass } from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { WorldLevel } from '../types/game';
import { playSfx } from '../utils/audio';
import { CinematicStoryScroll } from './CinematicStoryScroll';

interface WorldCinematicIntroProps {
  level: WorldLevel;
  customAssets: Partial<Record<AssetKey, string>>;
  soundEnabled: boolean;
  onComplete: () => void;
}

const INTRO_DURATION_MS = 8200;
const EXIT_FADE_MS = 380;

export const WorldCinematicIntro: React.FC<WorldCinematicIntroProps> = ({
  level,
  customAssets,
  soundEnabled,
  onComplete,
}) => {
  const [isExiting, setIsExiting] = useState(false);
  const finishedRef = useRef(false);

  const triggerExit = useCallback(
    (playClickSound: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (playClickSound) {
        playSfx('click', soundEnabled);
      }
      setIsExiting(true);
      window.setTimeout(() => {
        onComplete();
      }, EXIT_FADE_MS);
    },
    [onComplete, soundEnabled]
  );

  useEffect(() => {
    const autoTimer = window.setTimeout(() => {
      triggerExit(false);
    }, INTRO_DURATION_MS);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        triggerExit(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerExit]);

  const worldBgUrl = resolveAssetUrl(level.backgroundAssetKey, customAssets);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cinematic-world-title"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#050816] transition-opacity duration-300 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Latar Dunia dengan Gerakan Kamera Sinematik Menyamping */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={worldBgUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="animate-cinematic-camera h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#050816]/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040714]/90 via-transparent to-[#040714]/95" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${level.themeAccent}44 0%, transparent 65%)`,
          }}
        />
      </div>

      {/* Bilah Sinema Atas + Tombol Lewati */}
      <div className="relative z-10 flex items-center justify-between border-b border-amber-400/15 bg-[#040714]/82 px-5 py-3 backdrop-blur-sm sm:px-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-200/90">
          <Compass className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <span>
            Babak {level.id} · {level.subtitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => triggerExit(true)}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-[#121A3C]/90 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-300/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          Lewati Intro
        </button>
      </div>

      {/* Komponen Gulungan Cerita Sinematik di Tengah Panggung */}
      <div className="relative z-10 mx-auto flex w-full flex-1 items-center justify-center px-4 py-6 sm:px-6">
        <CinematicStoryScroll
          level={level}
          customAssets={customAssets}
          onContinue={() => triggerExit(true)}
          progressDurationSec={7.7}
        />
      </div>

      {/* Bilah Sinema Bawah */}
      <div
        aria-hidden="true"
        className="relative z-10 h-8 border-t border-amber-400/15 bg-[#040714]/82 sm:h-10"
      />
    </div>
  );
};
