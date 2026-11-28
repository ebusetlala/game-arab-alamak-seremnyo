import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Eye,
  MessageCircle,
  MousePointerClick,
  ScrollText,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { playSfx } from '../utils/audio';

export interface TutorialStep {
  id: string;
  selector: string;
  title: string;
  arabicTag: string;
  description: string;
  interactivePrompt?: string;
  icon: 'coins' | 'character' | 'quickChat' | 'audio' | 'crystal' | 'quest';
}

const FULL_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'coins',
    selector: '[data-tutorial="coins-counter"]',
    title: 'Penghitung Koin & Bintang',
    arabicTag: 'الكُنُوزُ وَالنُّجُومُ',
    description:
      'Setiap jawaban benar memberimu +50 hingga +100 koin serta bintang dunia untuk membuka lencana, menjaga streak harian, dan naik di papan skor.',
    icon: 'coins',
  },
  {
    id: 'character',
    selector: '[data-tutorial="speaker-character"]',
    title: 'Ikon Karakter & Pendamping',
    arabicTag: 'الأَصْدِقَاءُ',
    description:
      'Ketuk karakter utama (Aisyah, Kareem, Shameem) atau hewan ajaib untuk melihat ekspresi hidup dan mendengar sapaan bahasa Arab secara langsung.',
    interactivePrompt: 'Coba ketuk potret karakter yang sedang disorot!',
    icon: 'character',
  },
  {
    id: 'quick-chat',
    selector: '[data-tutorial="quick-chat"]',
    title: 'Bilah Quick Chat Arab',
    arabicTag: 'المُحَادَثَةُ السَّرِيعَةُ',
    description:
      'Gunakan sapaan cepat bahasa Arab untuk berbicara dengan rekan petualangmu dan memicu reaksi animasi khusus mereka.',
    interactivePrompt: 'Coba ketuk salah satu sapaan Arab di kotak sorotan!',
    icon: 'quickChat',
  },
  {
    id: 'audio',
    selector: '[data-tutorial="speak-arabic-btn"]',
    title: 'Tombol Dengarkan Arab',
    arabicTag: 'اسْتَمِعْ',
    description:
      'Tekan tombol speaker kapan saja untuk mendengarkan pelafalan kata atau kalimat Arab berharakat lengkap dengan jelas.',
    interactivePrompt: 'Coba tekan tombol speaker untuk mendengar pelafalan!',
    icon: 'audio',
  },
  {
    id: 'crystal',
    selector: '[data-tutorial="crystal-hint-btn"]',
    title: 'Bola Kristal Aisyah',
    arabicTag: 'بَلُّورَةُ عَائِشَةَ',
    description:
      'Menemui kosakata sulit? Ketuk Bola Kristal Aisyah untuk mengintip petunjuk arti tanpa mengurangi koin maupun bintangmu.',
    interactivePrompt: 'Coba ketuk Bola Kristal Aisyah untuk melihat petunjuk!',
    icon: 'crystal',
  },
  {
    id: 'quest',
    selector: '[data-tutorial="quest-options"]',
    title: 'Panel Jawaban Perkamen',
    arabicTag: 'التَّحَدِّي',
    description:
      'Pilih jawaban yang tepat atau ketuk tombol Lafalkan pada tiap kartu jawaban hingga seluruh misi dunia terselesaikan.',
    icon: 'quest',
  },
];

function getStepsForLevel(levelNumber?: number): TutorialStep[] {
  if (levelNumber === 2) {
    return [
      FULL_TUTORIAL_STEPS[0],
      {
        ...FULL_TUTORIAL_STEPS[1],
        description:
          'Di Perpustakaan Rune Kuno, Kareem dan rekan-rekannya siap menemani. Ketuk potret mereka atau hewan pendamping untuk sapaan penyemangat!',
      },
      {
        ...FULL_TUTORIAL_STEPS[3],
        description:
          'Ketuk tombol petunjuk suara agar kamu bisa mendengar susunan lengkap kalimat Arab sebelum merangkai potongan perkamen.',
      },
      {
        id: 'quest-scroll',
        selector: '[data-tutorial="quest-options"]',
        title: 'Susun Gulungan Perkamen',
        arabicTag: 'رَتِّبِ الكَلِمَاتِ',
        description:
          'Pada Dunia 2, ketuk potongan kata Arab secara berurutan sesuai arti bahasa Indonesia untuk membuka gerbang batu kuno.',
        icon: 'quest',
      },
    ];
  }

  if (levelNumber === 3) {
    return [
      FULL_TUTORIAL_STEPS[0],
      {
        ...FULL_TUTORIAL_STEPS[1],
        description:
          'Selamat datang di Hutan Kupu-Kupu Bercahaya! Shameem dan hewan ajaib hutan akan bereaksi terhadap setiap langkahmu.',
      },
      FULL_TUTORIAL_STEPS[2],
      {
        id: 'quest-dialogue',
        selector: '[data-tutorial="quest-options"]',
        title: 'Tantangan Dialog Penuh',
        arabicTag: 'حِوَارُ الغَابَةِ',
        description:
          'Pilih balasan dialog Arab paling tepat berdasarkan percakapan di Hutan Bercahaya, lalu klaim lencana puncak kerajaan!',
        icon: 'quest',
      },
    ];
  }

  return FULL_TUTORIAL_STEPS;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface LevelTutorialOverlayProps {
  isOpen: boolean;
  soundEnabled: boolean;
  levelNumber?: number;
  onFinish: () => void;
}

function renderStepIcon(icon: TutorialStep['icon']) {
  const cls = 'h-4 w-4 text-amber-300';
  switch (icon) {
    case 'coins':
      return <Coins className={cls} aria-hidden="true" />;
    case 'character':
      return <Users className={cls} aria-hidden="true" />;
    case 'quickChat':
      return <MessageCircle className={cls} aria-hidden="true" />;
    case 'audio':
      return <Volume2 className={cls} aria-hidden="true" />;
    case 'crystal':
      return <Eye className="h-4 w-4 text-purple-300" aria-hidden="true" />;
    case 'quest':
      return <ScrollText className={cls} aria-hidden="true" />;
  }
}

export const LevelTutorialOverlay: React.FC<LevelTutorialOverlayProps> = ({
  isOpen,
  soundEnabled,
  levelNumber,
  onFinish,
}) => {
  const steps = useMemo(() => getStepsForLevel(levelNumber), [levelNumber]);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [triedStepIds, setTriedStepIds] = useState<Record<string, boolean>>({});
  const [tooltipSize, setTooltipSize] = useState({ width: 368, height: 248 });
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });

  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const currentStep = steps[stepIndex] || steps[0];

  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector(currentStep.selector);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    const pad = 8;
    setTargetRect({
      top: Math.max(4, rect.top - pad),
      left: Math.max(4, rect.left - pad),
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    });
  }, [isOpen, currentStep]);

  useLayoutEffect(() => {
    if (!isOpen || !tooltipRef.current) return;
    const rect = tooltipRef.current.getBoundingClientRect();
    if (rect.height > 0 && rect.width > 0) {
      setTooltipSize((prev) =>
        Math.abs(prev.height - rect.height) > 2 || Math.abs(prev.width - rect.width) > 2
          ? { width: rect.width, height: rect.height }
          : prev
      );
    }
  }, [isOpen, stepIndex, triedStepIds, viewport.width]);

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      setTriedStepIds({});
      return;
    }

    const el = currentStep ? document.querySelector(currentStep.selector) : null;
    if (el) {
      const rect = el.getBoundingClientRect();
      const outOfView = rect.top < 0 || rect.bottom > window.innerHeight - 24;
      if (outOfView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }

    measureTarget();
    const settleTimer = window.setTimeout(measureTarget, 280);

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, stepIndex, currentStep, measureTarget]);

  // Deteksi klik langsung di dalam elemen yang sedang disorot agar tutorial terasa interaktif
  useEffect(() => {
    if (!isOpen || !currentStep?.interactivePrompt) return;

    const handleTargetClick = (event: MouseEvent) => {
      const el = document.querySelector(currentStep.selector);
      if (!el || !(event.target instanceof Node)) return;
      if (el.contains(event.target)) {
        setTriedStepIds((prev) => {
          if (prev[currentStep.id]) return prev;
          playSfx('companionChime', soundEnabled);
          return { ...prev, [currentStep.id]: true };
        });
      }
    };

    document.addEventListener('click', handleTargetClick, true);
    return () => document.removeEventListener('click', handleTargetClick, true);
  }, [isOpen, currentStep, soundEnabled]);

  const handleClose = useCallback(() => {
    playSfx('click', soundEnabled);
    onFinish();
  }, [onFinish, soundEnabled]);

  const handleNext = useCallback(() => {
    playSfx('click', soundEnabled);
    if (stepIndex + 1 < steps.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      onFinish();
    }
  }, [onFinish, soundEnabled, stepIndex, steps.length]);

  const handlePrev = useCallback(() => {
    playSfx('click', soundEnabled);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, [soundEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, stepIndex, handleClose, handleNext, handlePrev]);

  if (!isOpen || !currentStep) return null;

  const tooltipWidth = Math.min(372, viewport.width - 32);
  const measuredHeight = tooltipSize.height || 248;
  const gap = 16;

  let tooltipTop = Math.max(16, (viewport.height - measuredHeight) / 2);
  let tooltipLeft = Math.max(16, (viewport.width - tooltipWidth) / 2);
  let arrowDirection: 'up' | 'down' | 'none' = 'none';
  let arrowLeftOffset = tooltipWidth / 2;

  if (targetRect) {
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const spaceBelow = viewport.height - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;

    if (spaceBelow >= measuredHeight + gap + 12 || spaceBelow >= spaceAbove) {
      tooltipTop = Math.min(
        viewport.height - measuredHeight - 16,
        Math.max(16, targetRect.top + targetRect.height + gap)
      );
      arrowDirection = 'up';
    } else {
      tooltipTop = Math.max(16, targetRect.top - measuredHeight - gap);
      arrowDirection = 'down';
    }

    tooltipLeft = Math.min(
      viewport.width - tooltipWidth - 16,
      Math.max(16, targetCenterX - tooltipWidth / 2)
    );

    arrowLeftOffset = Math.min(
      tooltipWidth - 28,
      Math.max(24, targetCenterX - tooltipLeft)
    );
  }

  const isTried = Boolean(triedStepIds[currentStep.id]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-step-title"
      className="pointer-events-none fixed inset-0 z-50"
    >
      {/* 4-panel scrim di sekitar area sorotan sehingga elemen yang disorot tetap terbuka dan bisa diklik */}
      {targetRect ? (
        <>
          <div
            aria-hidden="true"
            onClick={handleClose}
            className="pointer-events-auto fixed top-0 right-0 left-0 bg-[#040714]/76 transition-all duration-300"
            style={{ height: Math.max(0, targetRect.top) }}
          />
          <div
            aria-hidden="true"
            onClick={handleClose}
            className="pointer-events-auto fixed right-0 bottom-0 left-0 bg-[#040714]/76 transition-all duration-300"
            style={{ top: Math.max(0, targetRect.top + targetRect.height) }}
          />
          <div
            aria-hidden="true"
            onClick={handleClose}
            className="pointer-events-auto fixed left-0 bg-[#040714]/76 transition-all duration-300"
            style={{
              top: Math.max(0, targetRect.top),
              width: Math.max(0, targetRect.left),
              height: Math.max(0, targetRect.height),
            }}
          />
          <div
            aria-hidden="true"
            onClick={handleClose}
            className="pointer-events-auto fixed right-0 bg-[#040714]/76 transition-all duration-300"
            style={{
              top: Math.max(0, targetRect.top),
              left: Math.max(0, targetRect.left + targetRect.width),
              height: Math.max(0, targetRect.height),
            }}
          />

          {/* Bingkai cahaya emas di sekeliling elemen UI aktif */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed rounded-2xl border-2 border-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.58)] transition-all duration-300 ease-out"
            style={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
            }}
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          onClick={handleClose}
          className="pointer-events-auto fixed inset-0 bg-[#040714]/76"
        />
      )}

      {/* Tooltip Mengambang Interaktif */}
      <div
        ref={tooltipRef}
        className="pointer-events-auto fixed z-50 transition-all duration-300 ease-out"
        style={{
          top: tooltipTop,
          left: tooltipLeft,
          width: tooltipWidth,
        }}
      >
        <div className="relative rounded-2xl border border-amber-300/60 bg-[#0F1638]/96 p-5 text-[#F4EFE6] shadow-[0_20px_50px_rgba(0,0,0,0.68)] backdrop-blur-md">
          {/* Panah penunjuk ke arah elemen yang disorot */}
          {arrowDirection === 'up' && (
            <div
              aria-hidden="true"
              className="absolute -top-2 h-4 w-4 -translate-x-1/2 rotate-45 border-t border-l border-amber-300/60 bg-[#0F1638]"
              style={{ left: arrowLeftOffset }}
            />
          )}
          {arrowDirection === 'down' && (
            <div
              aria-hidden="true"
              className="absolute -bottom-2 h-4 w-4 -translate-x-1/2 rotate-45 border-r border-b border-amber-300/60 bg-[#0F1638]"
              style={{ left: arrowLeftOffset }}
            />
          )}

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 tabular-nums">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {levelNumber ? `Panduan Dunia ${levelNumber}` : 'Panduan Penjelajah'} · Langkah{' '}
                {stepIndex + 1} / {steps.length}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup panduan tutorial"
              className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/15">
              {renderStepIcon(currentStep.icon)}
            </div>
            <div className="min-w-0">
              <h3
                id="tutorial-step-title"
                className="font-display text-base font-bold text-white"
              >
                {currentStep.title}
              </h3>
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-amiri text-right text-xs font-bold text-amber-300/90"
              >
                {currentStep.arabicTag}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
            {currentStep.description}
          </p>

          {currentStep.interactivePrompt && (
            <div
              className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                isTried
                  ? 'bg-emerald-950/75 text-emerald-200'
                  : 'bg-[#17214E] text-amber-200'
              }`}
            >
              {isTried ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  <span>Hebat! Kamu sudah mencobanya — klik Lanjut untuk meneruskan.</span>
                </>
              ) : (
                <>
                  <MousePointerClick
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>{currentStep.interactivePrompt}</span>
                </>
              )}
            </div>
          )}

          {/* Indikator titik langkah + tombol kontrol */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {steps.map((st, idx) => (
                <span
                  key={st.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-5 bg-amber-400'
                      : idx < stepIndex
                        ? 'w-2 bg-emerald-400'
                        : 'w-2 bg-slate-600'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {stepIndex === 0 ? (
                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
                >
                  Lewati
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-white/15 bg-[#161F4D] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-[#1E2A66]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kembali</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="btn-gold-hover inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-1.5 text-xs font-bold text-[#140E05]"
              >
                <span>{stepIndex + 1 === steps.length ? 'Mulai Bermain!' : 'Lanjut'}</span>
                {stepIndex + 1 === steps.length ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
