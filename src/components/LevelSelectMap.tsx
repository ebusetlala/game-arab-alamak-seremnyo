import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Castle,
  CheckCircle2,
  Compass,
  ImagePlus,
  Lock,
  Sparkles,
  Star,
} from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { WORLD_LEVELS } from '../data/gameData';
import { PlayerProgress } from '../types/game';
import { playSfx } from '../utils/audio';

interface LevelSelectMapProps {
  progress: PlayerProgress;
  onSelectLevel: (levelId: number) => void;
  onOpenSettings: () => void;
  customAssets: Partial<Record<AssetKey, string>>;
}

const SEEN_UNLOCKS_STORAGE_KEY = 'rahasia_malam_seen_unlocks_v1';

function loadSeenUnlocks(): number[] {
  try {
    const raw = localStorage.getItem(SEEN_UNLOCKS_STORAGE_KEY);
    if (!raw) return [1];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => typeof id === 'number')
      : [1];
  } catch {
    return [1];
  }
}

function saveSeenUnlocks(ids: number[]): void {
  try {
    localStorage.setItem(SEEN_UNLOCKS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Abaikan jika penyimpanan browser penuh
  }
}

function renderWorldIcon(worldId: number, className: string) {
  switch (worldId) {
    case 1:
      return <Castle className={className} aria-hidden="true" />;
    case 2:
      return <BookOpen className={className} aria-hidden="true" />;
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

interface Point2D {
  x: number;
  y: number;
}

interface FootprintStep {
  x: number;
  y: number;
  angleDeg: number;
  isRightFoot: boolean;
}

function sampleCubicBezierFootprints(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  count: number
): FootprintStep[] {
  const steps: FootprintStep[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.12 + (i / (count - 1)) * 0.76;
    const u = 1 - t;

    const x =
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x;
    const y =
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y;

    const dx =
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x);
    const dy =
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y);

    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const isRightFoot = i % 2 === 1;
    const strideOffset = (isRightFoot ? 1 : -1) * 7.5;

    steps.push({
      x: x + nx * strideOffset,
      y: y + ny * strideOffset,
      angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
      isRightFoot,
    });
  }
  return steps;
}

export const LevelSelectMap: React.FC<LevelSelectMapProps> = ({
  progress,
  onSelectLevel,
  onOpenSettings,
  customAssets,
}) => {
  const totalStars = Object.values(progress.levels).reduce((acc, lvl) => acc + lvl.stars, 0);
  const [justUnlockedIds, setJustUnlockedIds] = useState<number[]>([]);
  const [rattleLevelId, setRattleLevelId] = useState<number | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const rattleTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const unlockedLevelIds = useMemo(
    () =>
      WORLD_LEVELS.filter(
        (world) =>
          world.id === 1 ||
          Boolean(progress.levels[world.id]?.completed) ||
          Boolean(progress.levels[world.id - 1]?.completed)
      ).map((w) => w.id),
    [progress.levels]
  );

  // Deteksi level yang baru terbuka agar animasi unlock + denyut cincin emas langsung berjalan
  useEffect(() => {
    const storedSeen = loadSeenUnlocks();
    // Jika progres di-reset, bersihkan level yang kembali terkunci
    const prunedSeen = storedSeen.filter(
      (id) => id === 1 || unlockedLevelIds.includes(id)
    );
    const newlyUnlocked = unlockedLevelIds.filter(
      (id) => id > 1 && !prunedSeen.includes(id)
    );

    if (prunedSeen.length !== storedSeen.length) {
      saveSeenUnlocks(prunedSeen);
    }

    if (newlyUnlocked.length > 0) {
      setJustUnlockedIds((prev) => Array.from(new Set([...prev, ...newlyUnlocked])));
      playSfx('crystal', progress.soundEnabled);

      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = window.setTimeout(() => {
        const updatedSeen = Array.from(new Set([...prunedSeen, ...newlyUnlocked]));
        saveSeenUnlocks(updatedSeen);
        setJustUnlockedIds((prev) => prev.filter((id) => !newlyUnlocked.includes(id)));
      }, 4200);
    }
  }, [unlockedLevelIds, progress.soundEnabled]);

  useEffect(() => {
    return () => {
      if (rattleTimerRef.current) window.clearTimeout(rattleTimerRef.current);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleLockedClick = (worldId: number) => {
    playSfx('wrong', progress.soundEnabled);
    setRattleLevelId(worldId);
    setLockedNotice(
      `Dunia ${worldId} masih tersegel. Selesaikan seluruh tantangan di Level ${worldId - 1} untuk membukanya!`
    );

    if (rattleTimerRef.current) window.clearTimeout(rattleTimerRef.current);
    rattleTimerRef.current = window.setTimeout(() => {
      setRattleLevelId((prev) => (prev === worldId ? null : prev));
    }, 520);

    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setLockedNotice(null);
    }, 3200);
  };

  return (
    <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:py-12">
      {/* Header Peta Dunia */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-amber-400/15 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Peta Dunia Petualangan · Pilih Level</span>
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold text-white text-balance sm:text-4xl">
            Peta Tiga Dunia Misteri
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Jelajahi setiap dunia secara berurutan dan selesaikan keempat tantangan bahasa Arab
            untuk membuka gerbang dunia berikutnya serta meraih hingga 3 bintang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-amber-200 tabular-nums">
          <span>Total Bintang: {totalStars} / 9</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>
            Dunia Selesai:{' '}
            {Object.values(progress.levels).filter((l) => l.completed).length} / 3
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-gold-hover inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300/35 bg-[#151D44] px-3.5 py-2 text-xs font-semibold text-amber-100 hover:border-amber-300 hover:bg-[#1D285E]"
          >
            <ImagePlus className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span className="whitespace-nowrap">Unggah Latar Level</span>
          </button>
        </div>
      </div>

      {lockedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="animate-character-pop mb-6 flex items-center gap-2.5 rounded-xl border border-amber-400/35 bg-[#12183B]/95 px-4 py-3 text-xs font-medium text-amber-100 shadow-lg"
        >
          <Lock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{lockedNotice}</span>
        </div>
      )}

      {/* Peta Jejak Petualang & Jalur Cahaya Emas (Menghubungkan Level 1 → Level 2 → Level 3) */}
      <section
        aria-label="Jejak Petualang Antar Level"
        className="mb-7 rounded-2xl border border-amber-400/20 bg-[#0B112E]/85 px-4 py-4 shadow-lg backdrop-blur-md sm:px-6"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-200">
            Jejak Petualang · Jalur Cahaya Emas
          </span>
          <span className="text-slate-300">
            {justUnlockedIds.length > 0
              ? `Jejak kaki magis melangkah menuju Level ${Math.max(...justUnlockedIds)}...`
              : unlockedLevelIds.length > 1
                ? `Jejak petualang menuntun perjalananmu hingga Level ${Math.max(...unlockedLevelIds)}`
                : 'Selesaikan Level 1 untuk menyalakan jejak kaki magis pertama'}
          </span>
        </div>

        <div className="relative mx-auto w-full">
          <svg
            viewBox="0 0 1000 96"
            className="h-20 w-full overflow-visible sm:h-24"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="adventureGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="50%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
              <linearGradient id="adventureShimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,251,235,0)" />
                <stop offset="50%" stopColor="rgba(255,251,235,0.95)" />
                <stop offset="100%" stopColor="rgba(255,251,235,0)" />
              </linearGradient>
              <filter id="adventureGoldGlow" x="-20%" y="-60%" width="140%" height="220%">
                <feGaussianBlur stdDeviation="4.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {[
              {
                id: 'seg-1-2',
                fromId: 1,
                toId: 2,
                p0: { x: 160, y: 48 },
                p1: { x: 260, y: 14 },
                p2: { x: 400, y: 82 },
                p3: { x: 500, y: 48 },
                d: 'M 160 48 C 260 14, 400 82, 500 48',
              },
              {
                id: 'seg-2-3',
                fromId: 2,
                toId: 3,
                p0: { x: 500, y: 48 },
                p1: { x: 600, y: 14 },
                p2: { x: 740, y: 82 },
                p3: { x: 840, y: 48 },
                d: 'M 500 48 C 600 14, 740 82, 840 48',
              },
            ].map((seg) => {
              const segUnlocked = unlockedLevelIds.includes(seg.toId);
              const segJustLit = justUnlockedIds.includes(seg.toId);
              const drawClass = segJustLit
                ? 'animate-adventure-path-draw'
                : 'animate-adventure-path-draw-quick';
              const footprints = sampleCubicBezierFootprints(
                seg.p0,
                seg.p1,
                seg.p2,
                seg.p3,
                9
              );

              return (
                <g key={seg.id}>
                  {/* Jejak dasar redup saat level berikutnya belum terbuka */}
                  <path
                    d={seg.d}
                    fill="none"
                    pathLength={100}
                    stroke="rgba(148, 163, 184, 0.25)"
                    strokeWidth={2.4}
                    strokeDasharray="2.5 3.8"
                    strokeLinecap="round"
                  />

                  {/* Penanda samar jejak kaki yang belum ditempuh */}
                  {!segUnlocked &&
                    footprints.map((fp, stepIdx) => (
                      <g
                        key={`${seg.id}-ghost-${stepIdx}`}
                        transform={`translate(${fp.x}, ${fp.y}) rotate(${fp.angleDeg})`}
                        opacity={0.18}
                      >
                        <ellipse cx={2.2} cy={0} rx={3.1} ry={1.85} fill="#94A3B8" />
                        <ellipse cx={-2.9} cy={0} rx={1.7} ry={1.45} fill="#94A3B8" />
                      </g>
                    ))}

                  {segUnlocked && (
                    <>
                      {/* Aura cahaya emas melebar */}
                      <path
                        d={seg.d}
                        fill="none"
                        pathLength={100}
                        stroke="rgba(251, 191, 36, 0.4)"
                        strokeWidth={9}
                        strokeLinecap="round"
                        strokeDasharray="100"
                        className={drawClass}
                        filter="url(#adventureGoldGlow)"
                      />

                      {/* Garis inti cahaya emas utama yang perlahan muncul */}
                      <path
                        id={`adventure-curve-${seg.id}`}
                        d={seg.d}
                        fill="none"
                        pathLength={100}
                        stroke="url(#adventureGoldGrad)"
                        strokeWidth={3.4}
                        strokeLinecap="round"
                        strokeDasharray="100"
                        className={drawClass}
                      />

                      {/* Denyut kilau bintang mengalir sepanjang jalur emas */}
                      <path
                        d={seg.d}
                        fill="none"
                        pathLength={100}
                        stroke="url(#adventureShimmerGrad)"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeDasharray="16 84"
                        className="animate-adventure-path-glow-flow"
                      />

                      {/* Jejak Kaki Magis (kiri-kanan bergantian) muncul berurutan mengikuti arah level terbuka */}
                      {footprints.map((fp, stepIdx) => {
                        const stepDelayMs = stepIdx * (segJustLit ? 205 : 95);
                        return (
                          <g
                            key={`${seg.id}-fp-${stepIdx}`}
                            transform={`translate(${fp.x}, ${fp.y}) rotate(${fp.angleDeg})`}
                          >
                            <g
                              className="animate-explorer-footprint"
                              style={{ animationDelay: `${stepDelayMs}ms` }}
                              filter="url(#adventureGoldGlow)"
                            >
                              {/* Halo magis lembut di bawah telapak */}
                              <circle
                                cx={0}
                                cy={0}
                                r={5.4}
                                fill="rgba(251, 191, 36, 0.22)"
                              />
                              {/* Bagian depan telapak mengarah ke depan */}
                              <ellipse
                                cx={2.4}
                                cy={0}
                                rx={3.3}
                                ry={1.95}
                                fill="#FDE68A"
                                stroke="#F59E0B"
                                strokeWidth={0.7}
                              />
                              {/* Bagian tumit */}
                              <ellipse
                                cx={-2.8}
                                cy={0}
                                rx={1.85}
                                ry={1.55}
                                fill="#FBBF24"
                              />
                              {/* Percikan bintang kecil di ujung langkah */}
                              <circle cx={6.4} cy={fp.isRightFoot ? 0.6 : -0.6} r={0.95} fill="#FFFBEB" />
                            </g>
                          </g>
                        );
                      })}

                      {/* Bola cahaya emas berjalan dari level selesai ke level berikutnya saat baru terbuka */}
                      {segJustLit && (
                        <g filter="url(#adventureGoldGlow)">
                          <circle r={6.5} fill="#FFFBEB">
                            <animateMotion
                              dur="2.2s"
                              fill="freeze"
                              keyPoints="0;1"
                              keyTimes="0;1"
                              calcMode="spline"
                              keySplines="0.22 1 0.36 1"
                            >
                              <mpath href={`#adventure-curve-${seg.id}`} />
                            </animateMotion>
                          </circle>
                          <circle r={12} fill="rgba(251, 191, 36, 0.45)">
                            <animateMotion
                              dur="2.2s"
                              fill="freeze"
                              keyPoints="0;1"
                              keyTimes="0;1"
                              calcMode="spline"
                              keySplines="0.22 1 0.36 1"
                            >
                              <mpath href={`#adventure-curve-${seg.id}`} />
                            </animateMotion>
                          </circle>
                        </g>
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {/* Titik Simpul Level 1, 2, dan 3 */}
            {WORLD_LEVELS.map((world, idx) => {
              const cx = idx === 0 ? 160 : idx === 1 ? 500 : 840;
              const isCompletedNode = Boolean(progress.levels[world.id]?.completed);
              const isUnlockedNode = unlockedLevelIds.includes(world.id);
              const isJustUnlockedNode = justUnlockedIds.includes(world.id);

              return (
                <g key={world.id} transform={`translate(${cx}, 48)`}>
                  {isUnlockedNode && (
                    <circle
                      r={21}
                      fill={
                        isCompletedNode
                          ? 'rgba(251, 191, 36, 0.22)'
                          : 'rgba(251, 191, 36, 0.14)'
                      }
                      className={isJustUnlockedNode ? 'animate-adventure-node-ignite' : ''}
                    />
                  )}
                  <circle
                    r={14}
                    fill={
                      isCompletedNode
                        ? '#F59E0B'
                        : isUnlockedNode
                          ? '#16204E'
                          : '#0B1028'
                    }
                    stroke={
                      isCompletedNode
                        ? '#FEF3C7'
                        : isUnlockedNode
                          ? '#FBBF24'
                          : 'rgba(148, 163, 184, 0.45)'
                    }
                    strokeWidth={2.4}
                  />
                  <text
                    x={0}
                    y={4.5}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={
                      isCompletedNode
                        ? '#140E05'
                        : isUnlockedNode
                          ? '#FDE68A'
                          : '#94A3B8'
                    }
                  >
                    {world.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Jalur Koneksi Antar Kartu Dunia (Desktop Horizontal + Mobile Vertikal) */}
      <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-7">
        {/* Jembatan cahaya emas antar-kolom di Desktop */}
        {[1, 2].map((fromId) => {
          const isBridgeLit = unlockedLevelIds.includes(fromId + 1);
          const isBridgeJustLit = justUnlockedIds.includes(fromId + 1);
          const leftPos = fromId === 1 ? 'left-[33.333%]' : 'left-[66.666%]';

          return (
            <div
              key={`desktop-bridge-${fromId}`}
              aria-hidden="true"
              className={`pointer-events-none absolute top-28 z-20 hidden -translate-x-1/2 lg:flex lg:w-12 lg:items-center lg:justify-center ${leftPos}`}
            >
              <svg viewBox="0 0 64 24" className="h-6 w-14 overflow-visible">
                <line
                  x1="0"
                  y1="12"
                  x2="64"
                  y2="12"
                  stroke="rgba(148, 163, 184, 0.3)"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
                {isBridgeLit && (
                  <>
                    <path
                      d="M 0 12 L 64 12"
                      fill="none"
                      pathLength={100}
                      stroke="#FBBF24"
                      strokeWidth="6"
                      strokeOpacity="0.45"
                      strokeLinecap="round"
                      strokeDasharray="100"
                      className={
                        isBridgeJustLit
                          ? 'animate-adventure-path-draw'
                          : 'animate-adventure-path-draw-quick'
                      }
                    />
                    <path
                      d="M 0 12 L 64 12"
                      fill="none"
                      pathLength={100}
                      stroke="#FEF3C7"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeDasharray="100"
                      className={
                        isBridgeJustLit
                          ? 'animate-adventure-path-draw'
                          : 'animate-adventure-path-draw-quick'
                      }
                    />
                    <circle
                      cx="32"
                      cy="12"
                      r="4"
                      fill="#FFFBEB"
                      className={isBridgeJustLit ? 'animate-adventure-node-ignite' : ''}
                    />
                  </>
                )}
              </svg>
            </div>
          );
        })}

        {WORLD_LEVELS.map((world, idx) => {
          const lvlState = progress.levels[world.id] || {
            completed: false,
            stars: 0,
            bestCoins: 0,
          };
          const isUnlocked = unlockedLevelIds.includes(world.id);
          const isJustUnlocked = justUnlockedIds.includes(world.id);
          const isActiveFrontier = isUnlocked && !lvlState.completed;
          const isRattling = rattleLevelId === world.id;
          const bgUrl = resolveAssetUrl(world.backgroundAssetKey, customAssets);
          const showMobileBridgeAfter = idx < WORLD_LEVELS.length - 1;
          const isMobileBridgeLit = unlockedLevelIds.includes(world.id + 1);
          const isMobileBridgeJustLit = justUnlockedIds.includes(world.id + 1);

          return (
            <React.Fragment key={world.id}>
              <article
                className={`group relative z-10 flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-300 ${
                  !isUnlocked
                    ? 'border-slate-500/25 bg-[#0C122D]/90 shadow-lg'
                    : isJustUnlocked
                      ? 'border-amber-300/80 bg-[#121A42] shadow-[0_0_32px_rgba(251,191,36,0.28)]'
                      : 'border-amber-400/20 bg-[#101738] shadow-xl hover:-translate-y-1 hover:border-amber-400/50'
                }`}
              >
              <div>
                {/* Gambar Dunia dengan scrim kontras & status kunci/ikon peta */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={bgUrl}
                    alt={world.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-500 ${
                      isUnlocked
                        ? 'group-hover:scale-105'
                        : 'scale-[1.02] brightness-[0.42] contrast-[0.9] grayscale-[55%]'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      isUnlocked
                        ? 'bg-gradient-to-t from-[#101738] via-[#101738]/35 to-transparent'
                        : 'bg-gradient-to-t from-[#0C122D] via-[#090E26]/65 to-[#060918]/55'
                    }`}
                  />

                  {/* Kilau kabut tersegel halus untuk level yang masih terkunci */}
                  {!isUnlocked && (
                    <div
                      aria-hidden="true"
                      className="animate-lock-mist-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-purple-300/12 to-transparent"
                    />
                  )}

                  {/* Ikon Medali Level di Peta (Terbuka: Animasi Unlock + Cincin Emas | Terkunci: Animasi Segel) */}
                  <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2.5">
                    <div className="relative flex h-12 w-12 items-center justify-center">
                      {/* Cincin emas berdenyut saat level baru terbuka */}
                      {isJustUnlocked && (
                        <>
                          <span
                            aria-hidden="true"
                            className="animate-gold-ring-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.85)]"
                          />
                          <span
                            aria-hidden="true"
                            className="animate-gold-ring-pulse-delay pointer-events-none absolute inset-0 rounded-full border-2 border-amber-200/90 shadow-[0_0_14px_rgba(253,224,71,0.7)]"
                          />
                        </>
                      )}

                      {/* Denyut cincin emas lembut di level terdepan yang sedang terbuka */}
                      {isUnlocked && isActiveFrontier && !isJustUnlocked && (
                        <span
                          aria-hidden="true"
                          className="animate-gold-ring-ambient pointer-events-none absolute -inset-1 rounded-full border border-amber-400/55"
                        />
                      )}

                      <div
                        className={`relative flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                          !isUnlocked
                            ? `border-slate-400/40 bg-[#080D24]/90 text-slate-300 ${
                                isRattling ? 'animate-level-lock-rattle' : 'animate-level-lock-float'
                              }`
                            : isJustUnlocked
                              ? 'animate-level-unlock border-amber-300 bg-gradient-to-br from-amber-400/35 to-amber-600/30 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                              : lvlState.completed
                                ? 'border-emerald-300/60 bg-emerald-950/80 text-emerald-300'
                                : 'border-amber-300/65 bg-[#121B45]/90 text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                        }`}
                      >
                        {isUnlocked ? (
                          renderWorldIcon(world.id, 'h-5 w-5')
                        ) : (
                          <Lock className="h-5 w-5 text-slate-300" aria-hidden="true" />
                        )}
                      </div>
                    </div>

                    {isJustUnlocked && (
                      <span className="animate-character-pop rounded-full border border-amber-300/75 bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                        Baru Terbuka!
                      </span>
                    )}
                  </div>

                  {/* Penanda Bintang 1-3 di sudut kanan atas gambar */}
                  <div
                    aria-label={
                      isUnlocked
                        ? `Bintang diraih: ${lvlState.stars} dari 3`
                        : `Level ${world.id} masih terkunci`
                    }
                    className="absolute top-3.5 right-3.5 flex items-center gap-1 rounded-lg border border-amber-300/30 bg-[#070B1E]/85 px-2.5 py-1.5 backdrop-blur-md"
                  >
                    {[1, 2, 3].map((starNum) => (
                      <Star
                        key={starNum}
                        className={`h-4 w-4 ${
                          isUnlocked && starNum <= lvlState.stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  {/* Penanda segel terkunci di tengah gambar jika belum terbuka */}
                  {!isUnlocked && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/35 bg-[#070B1E]/85 px-3.5 py-1.5 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md">
                        <Lock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                        <span>Terkunci · Selesaikan Level {world.id - 1}</span>
                      </span>
                    </div>
                  )}

                  {/* Judul Arab dunia di bagian bawah gambar */}
                  <div className="absolute right-4 bottom-2 left-4 flex items-end justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isUnlocked ? 'text-amber-200' : 'text-slate-400'
                      }`}
                    >
                      {world.subtitle}
                    </span>
                    <span
                      lang="ar"
                      dir="rtl"
                      className={`font-arabic text-base font-bold drop-shadow ${
                        isUnlocked ? 'text-amber-100' : 'text-slate-400'
                      }`}
                    >
                      {world.arabicTitle}
                    </span>
                  </div>
                </div>

                {/* Konten Kartu Dunia */}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-2">
                    <h2
                      className={`font-display text-xl font-bold ${
                        isUnlocked ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {world.title}
                    </h2>
                    {lvlState.completed ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Selesai</span>
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-400">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Terkunci</span>
                      </span>
                    ) : null}
                  </div>

                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isUnlocked ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {world.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{world.challenges.length} Tantangan Misteri</span>
                    <span aria-hidden="true">·</span>
                    <span>Lentera, Gulungan &amp; Dialog</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 px-6 py-4">
                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => onSelectLevel(world.id)}
                    className="btn-gold-hover inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-[#140E05] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span className="whitespace-nowrap">
                      {lvlState.completed ? 'Mainkan Ulang Level' : `Masuki Level ${world.id}`}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLockedClick(world.id)}
                    aria-label={`Level ${world.id} terkunci. Selesaikan Level ${world.id - 1} terlebih dahulu.`}
                    className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-500/30 bg-[#13193A] px-4 py-2.5 text-sm font-semibold text-slate-400 transition-colors hover:border-amber-400/35 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      Selesaikan Level {world.id - 1} Dahulu
                    </span>
                  </button>
                )}
              </div>
            </article>

              {showMobileBridgeAfter && (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center py-1 lg:hidden"
                >
                  <svg viewBox="0 0 28 48" className="h-12 w-7 overflow-visible">
                    <line
                      x1="14"
                      y1="0"
                      x2="14"
                      y2="48"
                      stroke="rgba(148, 163, 184, 0.3)"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                      strokeLinecap="round"
                    />
                    {isMobileBridgeLit && (
                      <>
                        <path
                          d="M 14 0 L 14 48"
                          fill="none"
                          pathLength={100}
                          stroke="#FBBF24"
                          strokeWidth="7"
                          strokeOpacity="0.45"
                          strokeLinecap="round"
                          strokeDasharray="100"
                          className={
                            isMobileBridgeJustLit
                              ? 'animate-adventure-path-draw'
                              : 'animate-adventure-path-draw-quick'
                          }
                        />
                        <path
                          d="M 14 0 L 14 48"
                          fill="none"
                          pathLength={100}
                          stroke="#FEF3C7"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeDasharray="100"
                          className={
                            isMobileBridgeJustLit
                              ? 'animate-adventure-path-draw'
                              : 'animate-adventure-path-draw-quick'
                          }
                        />
                        <circle
                          cx="14"
                          cy="24"
                          r="4"
                          fill="#FFFBEB"
                          className={
                            isMobileBridgeJustLit ? 'animate-adventure-node-ignite' : ''
                          }
                        />
                        {[
                          { x: 9, y: 10, delay: 120 },
                          { x: 19, y: 20, delay: 320 },
                          { x: 9, y: 31, delay: 520 },
                          { x: 19, y: 41, delay: 720 },
                        ].map((step, stepIdx) => (
                          <g
                            key={`mobile-fp-${world.id}-${stepIdx}`}
                            transform={`translate(${step.x}, ${step.y}) rotate(90)`}
                          >
                            <g
                              className="animate-explorer-footprint"
                              style={{ animationDelay: `${step.delay}ms` }}
                            >
                              <ellipse cx={1.8} cy={0} rx={2.5} ry={1.5} fill="#FDE68A" />
                              <ellipse cx={-2.1} cy={0} rx={1.4} ry={1.2} fill="#FBBF24" />
                            </g>
                          </g>
                        ))}
                      </>
                    )}
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </main>
  );
};
