import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Lock,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import { CHARACTERS, WORLD_LEVELS } from '../data/gameData';
import { Challenge, PlayerProgress, WorldLevel } from '../types/game';
import {
  pauseSpeech,
  playSfx,
  resumeSpeech,
  speakArabic,
  speakNarrationSequence,
  stopSpeech,
} from '../utils/audio';

interface AudioLibraryViewProps {
  progress: PlayerProgress;
  customAssets: Partial<Record<AssetKey, string>>;
  onBackToMap: () => void;
}

interface UnlockedClipEntry {
  world: WorldLevel;
  challenge: Challenge;
  chapterNumber: number;
}

function buildArabicPlaybackText(challenge: Challenge): string {
  if (challenge.type === 'dialogue_choice' && challenge.options && challenge.correctOptionId) {
    const reply = challenge.options.find((opt) => opt.id === challenge.correctOptionId);
    if (reply) {
      return `${challenge.arabicPrompt} ... ${reply.arabic}`;
    }
  }
  if (challenge.type === 'lantern_vocab' && challenge.options && challenge.correctOptionId) {
    const answer = challenge.options.find((opt) => opt.id === challenge.correctOptionId);
    if (answer && answer.arabic !== challenge.arabicPrompt) {
      return `${challenge.arabicPrompt} ... ${answer.arabic}`;
    }
  }
  return challenge.arabicPrompt;
}

function buildIndonesianNarration(world: WorldLevel, challenge: Challenge): string {
  const speakerName = CHARACTERS[challenge.speaker]?.name || 'Penjelajah';
  return `${world.title}. ${speakerName}: ${challenge.storyIntro} ${challenge.masteryNote}`;
}

export const AudioLibraryView: React.FC<AudioLibraryViewProps> = ({
  progress,
  customAssets,
  onBackToMap,
}) => {
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  const [playingMode, setPlayingMode] = useState<'full' | 'arabic' | null>(null);
  const [playingPhase, setPlayingPhase] = useState<'narration' | 'arabic' | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [playlistLevelId, setPlaylistLevelId] = useState<number | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.85 | 1 | 1.15>(1);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const playlistCancelledRef = useRef(false);

  const unlockedClips = useMemo<UnlockedClipEntry[]>(() => {
    const entries: UnlockedClipEntry[] = [];
    WORLD_LEVELS.forEach((world) => {
      if (progress.levels[world.id]?.completed) {
        world.challenges.forEach((challenge, idx) => {
          entries.push({ world, challenge, chapterNumber: idx + 1 });
        });
      }
    });
    return entries;
  }, [progress.levels]);

  const activeEntry = useMemo(() => {
    const targetId = playingClipId || selectedClipId || unlockedClips[0]?.challenge.id;
    return unlockedClips.find((entry) => entry.challenge.id === targetId) || null;
  }, [playingClipId, selectedClipId, unlockedClips]);

  useEffect(() => {
    return () => {
      playlistCancelledRef.current = true;
      stopSpeech();
    };
  }, []);

  const arabicFontClass = progress.arabicFont === 'amiri' ? 'font-arabic' : 'font-arabic-naskh';

  const handleStopPlayback = () => {
    playlistCancelledRef.current = true;
    stopSpeech();
    setPlayingClipId(null);
    setPlayingMode(null);
    setPlayingPhase(null);
    setIsPaused(false);
    setPlaylistLevelId(null);
  };

  const handlePlayFullClip = (world: WorldLevel, challenge: Challenge) => {
    setSpeechNotice(null);
    setSelectedClipId(challenge.id);

    if (playingClipId === challenge.id && playingMode === 'full') {
      if (isPaused) {
        resumeSpeech();
        setIsPaused(false);
      } else {
        pauseSpeech();
        setIsPaused(true);
      }
      return;
    }

    playlistCancelledRef.current = true;
    setPlaylistLevelId(null);
    setIsPaused(false);
    playSfx('click', progress.soundEnabled);

    speakNarrationSequence(
      buildIndonesianNarration(world, challenge),
      buildArabicPlaybackText(challenge),
      {
        rateMultiplier: playbackSpeed,
        onStart: () => {
          setPlayingClipId(challenge.id);
          setPlayingMode('full');
        },
        onPhaseChange: (phase) => {
          setPlayingPhase(phase);
        },
        onEnd: () => {
          setPlayingClipId(null);
          setPlayingMode(null);
          setPlayingPhase(null);
          setIsPaused(false);
        },
        onBlocked: (msg) => {
          setPlayingClipId(null);
          setPlayingMode(null);
          setPlayingPhase(null);
          setIsPaused(false);
          setSpeechNotice(msg);
        },
        onUnavailable: () => {
          setPlayingClipId(null);
          setPlayingMode(null);
          setPlayingPhase(null);
          setIsPaused(false);
          setSpeechNotice('Audio tidak tersedia saat ini. Periksa koneksi internet atau izin suara browser Anda.');
        },
      }
    );
  };

  const handlePlayArabicOnly = (challenge: Challenge) => {
    setSpeechNotice(null);
    setSelectedClipId(challenge.id);

    if (playingClipId === challenge.id && playingMode === 'arabic') {
      handleStopPlayback();
      return;
    }

    playlistCancelledRef.current = true;
    setPlaylistLevelId(null);
    setIsPaused(false);
    playSfx('click', progress.soundEnabled);

    speakArabic(buildArabicPlaybackText(challenge), {
      rate: Math.min(1.4, Math.max(0.55, 0.82 * playbackSpeed)),
      onStart: () => {
        setPlayingClipId(challenge.id);
        setPlayingMode('arabic');
        setPlayingPhase('arabic');
      },
      onEnd: () => {
        setPlayingClipId(null);
        setPlayingMode(null);
        setPlayingPhase(null);
        setIsPaused(false);
      },
      onBlocked: (msg) => {
        setPlayingClipId(null);
        setPlayingMode(null);
        setPlayingPhase(null);
        setIsPaused(false);
        setSpeechNotice(msg);
      },
      onUnavailable: () => {
        setPlayingClipId(null);
        setPlayingMode(null);
        setPlayingPhase(null);
        setIsPaused(false);
        setSpeechNotice('Audio bahasa Arab tidak tersedia saat ini. Periksa koneksi internet atau izin suara browser Anda.');
      },
    });
  };

  const handlePlayWorldSequence = (world: WorldLevel) => {
    setSpeechNotice(null);
    if (playlistLevelId === world.id) {
      handleStopPlayback();
      return;
    }

    stopSpeech();
    playlistCancelledRef.current = false;
    setIsPaused(false);
    setPlaylistLevelId(world.id);
    playSfx('crystal', progress.soundEnabled);

    const playAtIndex = (index: number) => {
      if (playlistCancelledRef.current || index >= world.challenges.length) {
        setPlaylistLevelId(null);
        setPlayingClipId(null);
        setPlayingMode(null);
        setPlayingPhase(null);
        setIsPaused(false);
        return;
      }

      const ch = world.challenges[index];
      setSelectedClipId(ch.id);

      const ok = speakNarrationSequence(
        buildIndonesianNarration(world, ch),
        buildArabicPlaybackText(ch),
        {
          rateMultiplier: playbackSpeed,
          onStart: () => {
            setPlayingClipId(ch.id);
            setPlayingMode('full');
          },
          onPhaseChange: (phase) => {
            setPlayingPhase(phase);
          },
          onEnd: () => {
            if (!playlistCancelledRef.current) {
              window.setTimeout(() => playAtIndex(index + 1), 350);
            }
          },
          onBlocked: (msg) => {
            setPlaylistLevelId(null);
            setPlayingClipId(null);
            setPlayingMode(null);
            setPlayingPhase(null);
            setIsPaused(false);
            setSpeechNotice(msg);
          },
          onUnavailable: () => {
            setPlaylistLevelId(null);
            setPlayingClipId(null);
            setPlayingMode(null);
            setPlayingPhase(null);
            setIsPaused(false);
            setSpeechNotice('Audio tidak tersedia saat ini. Periksa koneksi internet atau izin suara browser Anda.');
          },
        }
      );

      if (!ok) {
        setPlaylistLevelId(null);
      }
    };

    playAtIndex(0);
  };

  const handlePlayerStep = (direction: -1 | 1) => {
    if (unlockedClips.length === 0) return;
    const currentIdx = activeEntry
      ? unlockedClips.findIndex((item) => item.challenge.id === activeEntry.challenge.id)
      : 0;
    const nextIdx = (currentIdx + direction + unlockedClips.length) % unlockedClips.length;
    const nextEntry = unlockedClips[nextIdx];
    handlePlayFullClip(nextEntry.world, nextEntry.challenge);
  };

  const handlePlayerPlayPause = () => {
    if (!activeEntry) return;
    if (playingClipId === activeEntry.challenge.id) {
      if (isPaused) {
        resumeSpeech();
        setIsPaused(false);
      } else {
        pauseSpeech();
        setIsPaused(true);
      }
    } else {
      handlePlayFullClip(activeEntry.world, activeEntry.challenge);
    }
  };

  const cyclePlaybackSpeed = () => {
    const nextSpeed: 0.85 | 1 | 1.15 =
      playbackSpeed === 1 ? 1.15 : playbackSpeed === 1.15 ? 0.85 : 1;
    setPlaybackSpeed(nextSpeed);
  };

  return (
    <section aria-label="Pustaka Suara Dialog Narasi Level" className="space-y-8">
      {speechNotice && (
        <div
          role="status"
          className="rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
        >
          {speechNotice}
        </div>
      )}

      {/* Kontrol Pemutar Audio Sederhana (Web Speech API) */}
      {unlockedClips.length > 0 && activeEntry && (
        <div
          aria-label="Pemutar Audio Narasi Pustaka Suara"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-purple-400/40 bg-gradient-to-r from-[#141D48] via-[#1A1B4B] to-[#11193B] p-5 shadow-xl lg:flex-row lg:items-center"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/45 bg-amber-400/15 text-amber-300">
              <Headphones className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-purple-200">
                <span>Pemutar Pustaka Suara</span>
                <span aria-hidden="true">·</span>
                <span>
                  Dunia {activeEntry.world.id} · Babak {activeEntry.chapterNumber}
                </span>
                {playingClipId === activeEntry.challenge.id && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">
                      {isPaused
                        ? 'Dijeda'
                        : playingPhase === 'narration'
                          ? 'Memutar Narasi (ID)'
                          : 'Memutar Dialog (AR)'}
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-display truncate text-base font-bold text-white sm:text-lg">
                {CHARACTERS[activeEntry.challenge.speaker]?.name}:{' '}
                {activeEntry.challenge.stageBadge}
              </h2>
              <p
                lang="ar"
                dir="rtl"
                className={`${arabicFontClass} truncate text-right text-base text-amber-200`}
              >
                {activeEntry.challenge.arabicPrompt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handlePlayerStep(-1)}
              aria-label="Rekaman sebelumnya"
              title="Sebelumnya"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#0C1230] text-slate-200 transition-colors hover:border-amber-300/60 hover:text-white"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handlePlayerPlayPause}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-[#140E05] transition-colors hover:bg-amber-300"
            >
              {playingClipId === activeEntry.challenge.id && !isPaused ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{isPaused ? 'Lanjutkan' : 'Putar'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStopPlayback}
              disabled={!playingClipId}
              aria-label="Hentikan pemutaran"
              title="Hentikan"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#0C1230] text-slate-200 transition-colors hover:border-rose-400/60 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handlePlayerStep(1)}
              aria-label="Rekaman berikutnya"
              title="Berikutnya"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#0C1230] text-slate-200 transition-colors hover:border-amber-300/60 hover:text-white"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={cyclePlaybackSpeed}
              title="Ubah kecepatan baca"
              className="cursor-pointer rounded-xl border border-purple-400/35 bg-purple-950/50 px-3 py-2.5 text-xs font-bold text-purple-100 tabular-nums transition-colors hover:border-purple-300"
            >
              {playbackSpeed}x
            </button>
          </div>
        </div>
      )}

      {/* Daftar Dialog Narasi Berdasarkan Dunia */}
      {WORLD_LEVELS.map((world) => {
        const levelProgress = progress.levels[world.id];
        const isWorldUnlocked = Boolean(levelProgress?.completed);
        const isWorldPlayingSequence = playlistLevelId === world.id;

        return (
          <div
            key={world.id}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isWorldUnlocked
                ? 'border-purple-400/35 bg-gradient-to-b from-[#131B42] to-[#0B112B]'
                : 'border-white/10 bg-[#0A0F24]/85'
            }`}
          >
            {/* Header Dunia */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
                  <span>Dunia {world.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{world.challenges.length} Potongan Dialog Narasi</span>
                  {isWorldUnlocked && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-300">{levelProgress.stars}/3 Bintang</span>
                    </>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-3">
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {world.title}
                  </h3>
                  <span lang="ar" dir="rtl" className="font-arabic text-lg text-amber-200">
                    {world.arabicTitle}
                  </span>
                </div>
              </div>

              {isWorldUnlocked ? (
                <button
                  type="button"
                  onClick={() => handlePlayWorldSequence(world)}
                  className={`inline-flex cursor-pointer items-center gap-2 self-start rounded-xl px-4 py-2.5 text-xs font-bold transition-colors sm:self-center ${
                    isWorldPlayingSequence
                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                      : 'bg-purple-600 text-white hover:bg-purple-500'
                  }`}
                >
                  {isWorldPlayingSequence ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Hentikan Putar Beruntun</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Putar Semua Narasi Dunia {world.id}</span>
                    </>
                  )}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Terkunci · Selesaikan Level {world.id}</span>
                </span>
              )}
            </div>

            {/* Daftar Klip Dialog Narasi */}
            {!isWorldUnlocked ? (
              <div className="flex flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center">
                <p className="max-w-2xl text-sm text-slate-400">
                  Selesaikan seluruh tantangan di Dunia {world.id} ({world.title}) untuk membuka
                  koleksi rekaman narasi cerita dan dialog bahasa Arabnya di Pustaka Suara.
                </p>
                <button
                  type="button"
                  onClick={onBackToMap}
                  className="cursor-pointer whitespace-nowrap rounded-lg border border-amber-400/35 bg-[#121A3E] px-4 py-2 text-xs font-semibold text-amber-200 hover:border-amber-300"
                >
                  Mainkan Level {world.id}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-6 lg:grid-cols-2">
                {world.challenges.map((ch, idx) => {
                  const speakerProfile = CHARACTERS[ch.speaker];
                  const speakerAsset = resolveAssetUrl(ch.speaker as AssetKey, customAssets);
                  const isClipActive = playingClipId === ch.id;
                  const replyOption =
                    ch.type === 'dialogue_choice' && ch.options && ch.correctOptionId
                      ? ch.options.find((opt) => opt.id === ch.correctOptionId)
                      : undefined;

                  return (
                    <article
                      key={ch.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                        isClipActive
                          ? 'border-amber-300/80 bg-[#1A2454] shadow-[0_0_24px_rgba(251,191,36,0.22)]'
                          : 'border-white/10 bg-[#0E1536]/90 hover:border-purple-400/35'
                      }`}
                    >
                      <div>
                        {/* Info Pembicara & Misi */}
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-amber-400/30 bg-[#070B1E] p-0.5">
                              <img
                                src={speakerAsset}
                                alt={speakerProfile.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-contain object-bottom"
                              />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-amber-300">
                                Babak {idx + 1} · {speakerProfile.name}
                              </div>
                              <div className="text-[11px] text-slate-400">{ch.stageBadge}</div>
                            </div>
                          </div>

                          {isClipActive && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                              <Volume2
                                className="h-4 w-4 animate-pulse text-amber-300"
                                aria-hidden="true"
                              />
                              <span>
                                {isPaused
                                  ? 'Dijeda'
                                  : playingPhase === 'narration'
                                    ? 'Narasi ID'
                                    : 'Dialog Arab'}
                              </span>
                            </span>
                          )}
                        </div>

                        {/* Narasi Cerita */}
                        <p className="text-sm leading-relaxed text-slate-200">{ch.storyIntro}</p>

                        {/* Teks Dialog Arab */}
                        <div className="mt-3 rounded-lg border border-amber-400/20 bg-[#080D24]/85 px-3.5 py-2.5">
                          <p
                            lang="ar"
                            dir="rtl"
                            className={`${arabicFontClass} text-right text-xl font-bold text-amber-100`}
                          >
                            {ch.arabicPrompt}
                          </p>
                          <p className="mt-0.5 text-xs italic text-slate-400">
                            {ch.transliteration}
                          </p>

                          {replyOption && (
                            <div className="mt-2 border-t border-white/10 pt-2">
                              <div className="text-[11px] font-semibold text-emerald-300">
                                Balasan Dialog:
                              </div>
                              <p
                                lang="ar"
                                dir="rtl"
                                className={`${arabicFontClass} text-right text-lg font-bold text-emerald-200`}
                              >
                                {replyOption.arabic}
                              </p>
                              <p className="text-xs text-slate-300">
                                {replyOption.transliteration} · {replyOption.meaning}
                              </p>
                            </div>
                          )}
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-purple-200/90">
                          {ch.masteryNote}
                        </p>
                      </div>

                      {/* Tombol Putar Audio */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => handlePlayFullClip(world, ch)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                            isClipActive && playingMode === 'full'
                              ? 'bg-purple-500 text-white hover:bg-purple-400'
                              : 'bg-amber-400 text-[#140E05] hover:bg-amber-300'
                          }`}
                        >
                          {isClipActive && playingMode === 'full' && !isPaused ? (
                            <>
                              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>Jeda</span>
                            </>
                          ) : isClipActive && playingMode === 'full' && isPaused ? (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>Lanjutkan</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>Putar Narasi &amp; Dialog</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePlayArabicOnly(ch)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            isClipActive && playingMode === 'arabic'
                              ? 'border-rose-400 bg-rose-950/60 text-rose-100'
                              : 'border-purple-400/40 bg-purple-950/40 text-purple-100 hover:border-purple-300'
                          }`}
                        >
                          {isClipActive && playingMode === 'arabic' ? (
                            <>
                              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>Stop Arab</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Dialog Arab</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
};
