import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Coins,
  HelpCircle,
  ImagePlus,
  MessageCircle,
  RotateCcw,
  Star,
  VolumeX,
  X,
} from 'lucide-react';
import { AssetKey, resolveAssetUrl } from '../config/assets';
import {
  BADGE_DEFINITIONS,
  CHARACTERS,
  QUICK_CHAT_PHRASES,
  QuickChatPhrase,
  WORLD_LEVELS,
} from '../data/gameData';
import {
  CharacterReactionState,
  MascotMood,
  QuickChatReaction,
  WorldLevel,
} from '../types/game';
import {
  playAmbientVocalization,
  playSfx,
  speakArabic,
  speakCharacterDialogue,
  stopSpeech,
} from '../utils/audio';
import { triggerFoxGoldStarsBurst, triggerLevelCelebration } from '../utils/celebration';
import { AchievementUnlockedModal } from './AchievementUnlockedModal';
import { ExplosiveCelebration } from './ExplosiveCelebration';
import { LevelTutorialOverlay } from './LevelTutorialOverlay';
import {
  CornerFoxMascot,
  InteractiveCompanionCreature,
  MascotAndCharacter,
} from './MascotAndCharacter';
import { ParchmentQuestPanel } from './ParchmentQuestPanel';
import { WorldCinematicIntro } from './WorldCinematicIntro';

interface LevelPlayViewProps {
  level: WorldLevel;
  arabicFont: 'amiri' | 'naskh';
  soundEnabled: boolean;
  voiceoverEnabled: boolean;
  onToggleArabicFont: () => void;
  onExitToMap: () => void;
  onOpenSettings: () => void;
  onGoToNextLevel: (nextLevelId: number) => void;
  onOpenBadges: () => void;
  onChallengeSolved: (
    challengeId: string,
    levelId: number,
    challengeType: 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice',
    coins: number
  ) => void;
  onChallengeMistake: (
    challengeId: string,
    levelId: number,
    challengeType: 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice'
  ) => void;
  onCrystalHint: () => void;
  onLevelFinished: (levelId: number, stars: 1 | 2 | 3, bonusCoins: number, badgeId: string) => void;
  shouldAutoShowTutorial: boolean;
  onTutorialComplete: () => void;
  customAssets: Partial<Record<AssetKey, string>>;
}

export const LevelPlayView: React.FC<LevelPlayViewProps> = ({
  level,
  arabicFont,
  soundEnabled,
  voiceoverEnabled,
  onToggleArabicFont,
  onExitToMap,
  onOpenSettings,
  onGoToNextLevel,
  onOpenBadges,
  onChallengeSolved,
  onChallengeMistake,
  onCrystalHint,
  onLevelFinished,
  shouldAutoShowTutorial,
  onTutorialComplete,
  customAssets,
}) => {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [earnedInLevel, setEarnedInLevel] = useState(0);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [reactionState, setReactionState] = useState<CharacterReactionState>('normal');
  const [activeSpeakingEntity, setActiveSpeakingEntity] = useState<
    null | 'speaker' | 'fox' | 'wiseOwl' | 'wingedCat' | 'crystalChameleon'
  >('speaker');
  const [mascotLine, setMascotLine] = useState(
    'Perhatikan harakat dengan teliti, aku di sini menemanimu!'
  );
  const [isCompleted, setIsCompleted] = useState(false);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [finalStars, setFinalStars] = useState<1 | 2 | 3>(3);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [showCinematicIntro, setShowCinematicIntro] = useState(true);
  const [quickChatReaction, setQuickChatReaction] = useState<QuickChatReaction | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    if (showCinematicIntro || !shouldAutoShowTutorial) return;
    const timer = window.setTimeout(() => {
      setIsTutorialOpen(true);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [showCinematicIntro, shouldAutoShowTutorial]);

  const handleFinishTutorial = () => {
    setIsTutorialOpen(false);
    onTutorialComplete();
  };

  const currentChallenge = level.challenges[challengeIndex];
  const worldBgUrl = resolveAssetUrl(level.backgroundAssetKey, customAssets);
  const activeMainSpeaker: 'aisyah' | 'kareem' | 'shameem' =
    currentChallenge.speaker === 'kareem' || currentChallenge.speaker === 'shameem'
      ? currentChallenge.speaker
      : 'aisyah';

  const moodTimerRef = useRef<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const quickChatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setQuickChatReaction(null);
    setActiveSpeakingEntity('speaker');
    const introTimer = window.setTimeout(() => {
      setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev));
    }, 2400);
    return () => window.clearTimeout(introTimer);
  }, [currentChallenge.id]);

  // Sulih Suara Karakter otomatis dengan Web Speech API sesuai kepribadian Aisyah, Kareem, dan Shameem
  useEffect(() => {
    if (!voiceoverEnabled) {
      stopSpeech();
      return;
    }
    if (showCinematicIntro || isTutorialOpen || isCompleted) return;

    const voiceTimer = window.setTimeout(() => {
      speakCharacterDialogue(
        activeMainSpeaker,
        currentChallenge.storyIntro,
        currentChallenge.arabicPrompt,
        {
          onStart: () => {
            setAudioNotice(null);
            setActiveSpeakingEntity('speaker');
          },
          onEnd: () =>
            setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev)),
          onBlocked: (msg) => {
            setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev));
            setAudioNotice(msg);
          },
        }
      );
    }, 280);

    return () => {
      window.clearTimeout(voiceTimer);
      stopSpeech();
    };
  }, [
    voiceoverEnabled,
    showCinematicIntro,
    isTutorialOpen,
    isCompleted,
    currentChallenge.id,
    currentChallenge.storyIntro,
    currentChallenge.arabicPrompt,
    activeMainSpeaker,
  ]);

  // Vokalisasi ambient halus (gumaman penasaran / helaan napas kecil) secara berkala saat karakter diam (idle)
  useEffect(() => {
    const isSceneIdle =
      soundEnabled &&
      !showCinematicIntro &&
      !isTutorialOpen &&
      !isCompleted &&
      reactionState === 'normal' &&
      mascotMood === 'idle' &&
      activeSpeakingEntity === null &&
      quickChatReaction === null;

    if (!isSceneIdle) return;

    let timerId = 0;
    const scheduleNextVocalization = () => {
      const delayMs = 11500 + Math.floor(Math.random() * 7000);
      timerId = window.setTimeout(() => {
        const pool = [
          activeMainSpeaker,
          activeMainSpeaker,
          'fox',
          'wiseOwl',
          'wingedCat',
        ] as const;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        playAmbientVocalization(chosen, soundEnabled);
        scheduleNextVocalization();
      }, delayMs);
    };

    scheduleNextVocalization();
    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [
    soundEnabled,
    showCinematicIntro,
    isTutorialOpen,
    isCompleted,
    reactionState,
    mascotMood,
    activeSpeakingEntity,
    quickChatReaction,
    activeMainSpeaker,
  ]);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (quickChatTimerRef.current) window.clearTimeout(quickChatTimerRef.current);
      stopSpeech();
    };
  }, []);

  const scheduleIdleMood = (delayMs: number) => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMascotMood((prev) => (prev === 'happy' || prev === 'idle' ? prev : 'idle'));
    }, delayMs);
  };

  const scheduleNormalReaction = (delayMs: number) => {
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => {
      setReactionState((prev) => (prev === 'happy' ? prev : 'normal'));
    }, delayMs);
  };

  const handleSuccess = (coins: number) => {
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    setEarnedInLevel((prev) => prev + coins);
    setMascotMood('happy');
    setReactionState('happy');
    setMascotLine(`Hebat! +${coins} koin untuk tim kita!`);
    triggerFoxGoldStarsBurst();
    onChallengeSolved(currentChallenge.id, level.id, currentChallenge.type, coins);
  };

  const handleMistake = () => {
    setMistakesCount((prev) => prev + 1);
    setMascotMood('confused');
    setReactionState('wrong');
    setMascotLine('Waduh! Coba dengarkan audionya atau intip Bola Kristal Aisyah!');
    onChallengeMistake(currentChallenge.id, level.id, currentChallenge.type);
    scheduleIdleMood(1500);
    scheduleNormalReaction(1700);
  };

  const handleCrystalHintUsed = () => {
    setReactionState('hint');
    setMascotLine('Bola Kristal Aisyah menyala! Perhatikan petunjuk artinya.');
    onCrystalHint();
    scheduleNormalReaction(2600);
  };

  const handleFoxClicked = () => {
    setMascotMood('clicked');
    setMascotLine('Hap! Aku siap menemanimu menaklukkan misi ini!');
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMascotMood('idle');
    }, 1050);
  };

  useEffect(() => {
    if (!isCompleted) return;
    const cancelCelebration = triggerLevelCelebration(finalStars);
    return () => {
      cancelCelebration();
    };
  }, [isCompleted, finalStars]);

  const handleNextChallenge = () => {
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    if (challengeIndex + 1 < level.challenges.length) {
      setChallengeIndex((prev) => prev + 1);
      setMascotMood('idle');
      setReactionState('normal');
      setMascotLine('Misi baru terbuka! Mari pecahkan bersama.');
    } else {
      const stars: 1 | 2 | 3 = mistakesCount === 0 ? 3 : mistakesCount <= 2 ? 2 : 1;
      const bonus = 100;
      setFinalStars(stars);
      setEarnedInLevel((prev) => prev + bonus);
      setIsCompleted(true);
      setShowAchievementModal(true);
      setMascotMood('happy');
      setReactionState('happy');
      onLevelFinished(level.id, stars, bonus, level.badgeId);
    }
  };

  const handleQuickChat = (phrase: QuickChatPhrase) => {
    const reply = phrase.replies[activeMainSpeaker];
    playSfx('quickChat', soundEnabled);

    setQuickChatReaction({
      nonce: Date.now(),
      phraseId: phrase.id,
      replyArabic: reply.arabic,
      replyTransliteration: reply.transliteration,
      replyMeaning: reply.meaning,
      animStyle: phrase.animStyle,
    });

    if (mascotMood !== 'happy') {
      setMascotMood('clicked');
      setMascotLine(`${CHARACTERS[activeMainSpeaker].name} membalas sapaanmu!`);
      scheduleIdleMood(1300);
    }

    speakArabic(reply.arabic, {
      speakerId: activeMainSpeaker,
      onStart: () => {
        setAudioNotice(null);
        setActiveSpeakingEntity('speaker');
      },
      onEnd: () =>
        setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev)),
      onBlocked: (msg) => {
        setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev));
        setAudioNotice(msg);
      },
      onUnavailable: () => {
        setActiveSpeakingEntity((prev) => (prev === 'speaker' ? null : prev));
        setAudioNotice(
          'Audio bahasa Arab tidak tersedia saat ini. Periksa koneksi internet atau izin suara browser Anda.'
        );
      },
    });

    if (quickChatTimerRef.current) window.clearTimeout(quickChatTimerRef.current);
    quickChatTimerRef.current = window.setTimeout(() => {
      setQuickChatReaction(null);
    }, 3600);
  };

  const handleReplay = () => {
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    if (quickChatTimerRef.current) window.clearTimeout(quickChatTimerRef.current);
    stopSpeech();
    setQuickChatReaction(null);
    setChallengeIndex(0);
    setMistakesCount(0);
    setEarnedInLevel(0);
    setIsCompleted(false);
    setShowAchievementModal(false);
    setMascotMood('idle');
    setReactionState('normal');
    setMascotLine('Ayo mulai petualangan ulang di dunia ini!');
  };

  const nextLevelExists = WORLD_LEVELS.some((w) => w.id === level.id + 1);
  const unlockedBadge = BADGE_DEFINITIONS.find((b) => b.id === level.badgeId);

  return (
    <main className="relative min-h-[calc(100vh-65px)] overflow-hidden">
      {/* Latar Dunia Utama dengan lapisan gelap transparan tipis agar perkamen & teks Arab tetap jelas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img
          src={worldBgUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-100"
        />
        <div className="absolute inset-0 bg-[#070B1E]/38" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B1E]/55 via-transparent to-[#070B1E]/70" />
      </div>

      {/* Konten Arena Gameplay */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-4 pt-6 pb-12 sm:px-6 lg:py-8 lg:pb-14">
        {/* Baris Kontrol Atas Arena */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExitToMap}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-400/30 bg-[#0C1330]/85 px-3.5 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition-colors hover:border-amber-400/60 hover:bg-[#141F4D]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Kembali ke Peta Level</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-purple-300/30 bg-[#14193D]/85 px-3 py-2 text-xs font-semibold text-purple-100 backdrop-blur-md transition-colors hover:border-purple-300/60 hover:bg-[#1E2559]"
            >
              <ImagePlus className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
              <span className="whitespace-nowrap">Unggah Latar Level</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTutorialOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/30 bg-[#14193D]/85 px-3 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md transition-colors hover:border-amber-300/60 hover:bg-[#1E2559]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span className="whitespace-nowrap">Panduan</span>
            </button>
          </div>

          {/* Indikator progres bar tantangan */}
          <div className="flex items-center gap-3 rounded-lg bg-[#070B1E]/70 px-3 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-sm">
            <span>
              Level {level.id}: {level.title}
            </span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <div className="flex items-center gap-1.5" aria-label="Progres misi">
              {level.challenges.map((ch, idx) => (
                <span
                  key={ch.id}
                  className={`h-2 w-7 rounded-full transition-colors ${
                    idx < challengeIndex
                      ? 'bg-emerald-400'
                      : idx === challengeIndex
                        ? 'bg-amber-400'
                        : 'bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>
          {/* Kucing Bersayap terbang membentuk lintasan angka delapan di sudut kanan atas arena */}
          <div className="pointer-events-auto hidden sm:block">
            <InteractiveCompanionCreature
              creatureId="wingedCat"
              reactionState={reactionState}
              isDimmedByOtherSpeaker={
                activeSpeakingEntity !== null && activeSpeakingEntity !== 'wingedCat'
              }
              onSpeakingChange={(speaking) =>
                setActiveSpeakingEntity(speaking ? 'wingedCat' : null)
              }
              soundEnabled={soundEnabled}
              customAssets={customAssets}
              className="h-20 w-28 lg:h-24 lg:w-32"
            />
          </div>
        </div>

        {audioNotice && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-400/45 bg-amber-950/85 px-4 py-2.5 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-2">
              <VolumeX className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{audioNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setAudioNotice(null)}
              aria-label="Tutup pesan audio"
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-amber-200 transition-colors hover:bg-amber-900/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Grid 2 Kolom: Kiri Karakter Pembicara + Quick Chat + Najm si Rubah, Kanan Panel Misi Perkamen + Burung Hantu */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col gap-3 lg:col-span-5 lg:col-start-1">
            <div data-tutorial="speaker-character" className="rounded-2xl">
              <MascotAndCharacter
                speaker={currentChallenge.speaker}
                challengeId={currentChallenge.id}
                challengeType={currentChallenge.type}
                reactionState={reactionState}
                isActivelySpeaking={activeSpeakingEntity === 'speaker'}
                isDimmedByOtherSpeaker={
                  activeSpeakingEntity !== null && activeSpeakingEntity !== 'speaker'
                }
                onSpeakingChange={(speaking) =>
                  setActiveSpeakingEntity(speaking ? 'speaker' : null)
                }
                soundEnabled={soundEnabled}
                customAssets={customAssets}
                quickChatReaction={quickChatReaction}
              />
            </div>

            {/* Bilah Quick Chat Arab Interaktif */}
            <div
              data-tutorial="quick-chat"
              aria-label="Sapaan Cepat Bahasa Arab"
              className="relative z-20 rounded-xl border border-amber-400/25 bg-[#090E26]/88 p-3 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-amber-200">
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>Sapa {CHARACTERS[activeMainSpeaker].name} (Quick Chat)</span>
                </span>
                <span className="text-[11px] font-normal text-slate-400">Ketuk frasa Arab</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {QUICK_CHAT_PHRASES.map((phrase) => {
                  const isActivePhrase = quickChatReaction?.phraseId === phrase.id;
                  return (
                    <button
                      key={phrase.id}
                      type="button"
                      onClick={() => handleQuickChat(phrase)}
                      className={`flex min-h-[44px] cursor-pointer flex-col items-end justify-center rounded-lg border px-3 py-1.5 text-right transition-colors ${
                        isActivePhrase
                          ? 'border-emerald-400/70 bg-emerald-950/65 text-emerald-100'
                          : 'border-white/15 bg-[#121B42]/90 text-amber-100 hover:border-amber-300/60 hover:bg-[#192559]'
                      }`}
                    >
                      <span
                        lang="ar"
                        dir="rtl"
                        className="font-arabic-naskh w-full truncate text-sm font-bold leading-snug"
                      >
                        {phrase.arabic}
                      </span>
                      <span className="w-full truncate text-left text-[11px] text-slate-300">
                        {phrase.meaning}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <ParchmentQuestPanel
              levelTitle={`Level ${level.id}: ${level.title}`}
              challenge={currentChallenge}
              challengeIndex={challengeIndex}
              totalChallenges={level.challenges.length}
              arabicFont={arabicFont}
              onToggleArabicFont={onToggleArabicFont}
              onSuccess={handleSuccess}
              onMistake={handleMistake}
              onNext={handleNextChallenge}
              onCrystalHint={handleCrystalHintUsed}
              onSpeakingPromptChange={(speaking) =>
                setActiveSpeakingEntity(speaking ? 'speaker' : null)
              }
              topPerch={
                <InteractiveCompanionCreature
                  creatureId="wiseOwl"
                  reactionState={reactionState}
                  isDimmedByOtherSpeaker={
                    activeSpeakingEntity !== null && activeSpeakingEntity !== 'wiseOwl'
                  }
                  onSpeakingChange={(speaking) =>
                    setActiveSpeakingEntity(speaking ? 'wiseOwl' : null)
                  }
                  soundEnabled={soundEnabled}
                  customAssets={customAssets}
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />
              }
            />

            {/* Bunglon Kristal Magis di kanan bawah panel tantangan (tidak menutupi tombol 'Lafalkan') */}
            <div className="hidden justify-end sm:flex">
              <InteractiveCompanionCreature
                creatureId="crystalChameleon"
                reactionState={reactionState}
                isDimmedByOtherSpeaker={
                  activeSpeakingEntity !== null && activeSpeakingEntity !== 'crystalChameleon'
                }
                onSpeakingChange={(speaking) =>
                  setActiveSpeakingEntity(speaking ? 'crystalChameleon' : null)
                }
                soundEnabled={soundEnabled}
                customAssets={customAssets}
                className="h-24 w-28 lg:h-28 lg:w-32"
              />
            </div>
          </div>

          {/* Maskot Najm si Rubah ditempatkan di pojok kiri bawah grid sehingga tidak pernah menutupi tombol 'Lafalkan' */}
          <div className="lg:col-span-5 lg:col-start-1 lg:self-end">
            <CornerFoxMascot
              mascotMood={mascotMood}
              reactionState={reactionState}
              mascotLine={mascotLine}
              isDimmedByOtherSpeaker={
                activeSpeakingEntity !== null && activeSpeakingEntity !== 'fox'
              }
              onSpeakingChange={(speaking) =>
                setActiveSpeakingEntity(speaking ? 'fox' : null)
              }
              soundEnabled={soundEnabled}
              onFoxClicked={handleFoxClicked}
              customAssets={customAssets}
            />
          </div>
        </div>
      </div>

      {/* Modal Achievement Unlocked 3D Lencana Unik Level setelah menyelesaikan dunia */}
      {isCompleted && showAchievementModal && unlockedBadge && (
        <AchievementUnlockedModal
          isOpen={showAchievementModal}
          level={level}
          badge={unlockedBadge}
          soundEnabled={soundEnabled}
          onContinue={() => setShowAchievementModal(false)}
        />
      )}

      {/* Modal Penyelesaian Level (1–3 Bintang & Badge Penghargaan) */}
      {isCompleted && (!showAchievementModal || !unlockedBadge) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-complete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/85 p-4 backdrop-blur-md"
        >
          <div className="parchment-surface w-full max-w-lg rounded-2xl border-2 border-[#A67C46] p-6 text-center text-[#2B1D11] shadow-2xl sm:p-8">
            <div className="mb-3 flex justify-center gap-2">
              {[1, 2, 3].map((starNum) => (
                <Star
                  key={starNum}
                  className={`h-11 w-11 transition-transform ${
                    starNum <= finalStars
                      ? 'scale-105 fill-amber-500 text-amber-600 drop-shadow'
                      : 'text-[#C2A97E]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <div className="text-xs font-bold text-[#8A440F]">
              Dunia {level.id} Ditaklukkan · {finalStars} / 3 Bintang
            </div>
            <h2 id="level-complete-title" className="font-display mt-1 text-2xl font-bold sm:text-3xl">
              {level.title} Selesai!
            </h2>
            <p className="mt-2 text-sm text-[#54391F]">
              {mistakesCount === 0
                ? 'Sempurna! Tidak ada satu pun kesalahan di seluruh misi.'
                : `Bagus sekali! Kamu menyelesaikan seluruh tantangan dengan ${mistakesCount} kali percobaan ulang.`}
            </p>

            {/* Ringkasan Koin & Badge */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#A67C46]/45 bg-[#FFF8EA] p-3.5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7A5226]">
                  <Coins className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>Total Hadiah Level</span>
                </div>
                <div className="mt-1 text-xl font-bold text-[#2C1D11] tabular-nums">
                  +{earnedInLevel} Koin
                </div>
              </div>

              {unlockedBadge && (
                <div className="rounded-xl border border-purple-700/35 bg-[#F2E9FB] p-3.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-purple-800">
                    <Award className="h-4 w-4 text-purple-700" aria-hidden="true" />
                    <span>Badge Terbuka</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-purple-950">
                    {unlockedBadge.title}
                  </div>
                </div>
              )}
            </div>

            {/* Tombol Aksi */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {nextLevelExists && (
                <button
                  type="button"
                  onClick={() => onGoToNextLevel(level.id + 1)}
                  className="cursor-pointer rounded-xl bg-[#7C4711] px-5 py-3 text-sm font-bold text-amber-50 transition-colors hover:bg-[#5E340A]"
                >
                  Lanjut ke Level {level.id + 1}
                </button>
              )}

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#9E7742] bg-[#FAF0DB] px-4 py-3 text-sm font-semibold text-[#3C2610] hover:bg-[#EFE0BF]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Ulangi</span>
              </button>

              <button
                type="button"
                onClick={onOpenBadges}
                className="cursor-pointer rounded-xl border border-[#9E7742] bg-transparent px-4 py-3 text-sm font-semibold text-[#4B3116] hover:bg-[#EAD5AF]/60"
              >
                Lihat Badge
              </button>
            </div>
          </div>
        </div>
      )}

      <ExplosiveCelebration
        active={isCompleted}
        stars={finalStars}
        bonusCoins={100}
        levelTitle={level.title}
      />

      <LevelTutorialOverlay
        isOpen={isTutorialOpen}
        soundEnabled={soundEnabled}
        levelNumber={level.id}
        onFinish={handleFinishTutorial}
      />

      {showCinematicIntro && (
        <WorldCinematicIntro
          level={level}
          customAssets={customAssets}
          soundEnabled={soundEnabled}
          onComplete={() => setShowCinematicIntro(false)}
        />
      )}
    </main>
  );
};
