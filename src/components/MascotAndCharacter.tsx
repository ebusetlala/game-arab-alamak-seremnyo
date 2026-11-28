import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import { AssetKey, resolveCharacterExpressionUrl } from '../config/assets';
import { ARABIC_CHEER_PHRASES, ArabicCheerPhrase, CHARACTERS } from '../data/gameData';
import {
  ChallengeType,
  CharacterExpression,
  CharacterId,
  CharacterReactionState,
  MascotMood,
  QuickChatReaction,
} from '../types/game';
import { playSfx, speakArabic } from '../utils/audio';

const STAR_SPARKS = [
  { tx: '-44px', ty: '-62px', delay: '0ms' },
  { tx: '40px', ty: '-68px', delay: '50ms' },
  { tx: '-64px', ty: '-24px', delay: '80ms' },
  { tx: '60px', ty: '-28px', delay: '35ms' },
  { tx: '0px', ty: '-82px', delay: '100ms' },
  { tx: '-24px', ty: '-46px', delay: '130ms' },
  { tx: '28px', ty: '-50px', delay: '160ms' },
];

function useArabicCheer(
  characterId: CharacterId,
  soundEnabled: boolean,
  onSpeakingChange?: (speaking: boolean) => void
) {
  const [cheer, setCheer] = useState<ArabicCheerPhrase | null>(null);
  const [isCheering, setIsCheering] = useState(false);
  const timerRef = useRef<number | null>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerCheer = (sfxType: 'foxPlayful' | 'companionChime' = 'companionChime') => {
    const list = ARABIC_CHEER_PHRASES[characterId] || ARABIC_CHEER_PHRASES.fox;
    const nextPhrase = list[indexRef.current % list.length];
    indexRef.current += 1;

    setCheer(nextPhrase);
    setIsCheering(true);
    onSpeakingChange?.(true);
    playSfx(sfxType, soundEnabled);
    speakArabic(nextPhrase.arabic, {
      onEnd: () => {
        setIsCheering(false);
        onSpeakingChange?.(false);
      },
    });

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCheer(null);
      setIsCheering(false);
      onSpeakingChange?.(false);
    }, 3200);
  };

  return { cheer, isCheering, triggerCheer };
}

function mapReactionToExpression(reactionState: CharacterReactionState): CharacterExpression {
  if (reactionState === 'happy') return 'happy';
  if (reactionState === 'wrong') return 'thinking';
  return 'normal';
}

interface ExpressionEffectsOverlayProps {
  reactionState: CharacterReactionState;
  size?: 'lg' | 'sm';
  faceTopPercent?: number;
}

/**
 * Lapisan Efek Ekspresi SVG & Visual Jelas di dekat wajah/kepala karakter:
 * - Benar: bintang emas berputar mengelilingi karakter, mata berbinar SVG,
 *          pipi merona (blush), dan balon ekspresi bahagia besar.
 * - Salah: ikon tanda tanya besar (❓) dan tetes keringat kartun animasi SVG di samping kepala.
 * - Petunjuk: bola lampu bersinar 💡 di samping kepala.
 */
const ExpressionEffectsOverlay: React.FC<ExpressionEffectsOverlayProps> = ({
  reactionState,
  size = 'lg',
  faceTopPercent = 22,
}) => {
  if (reactionState === 'normal') return null;

  if (reactionState === 'happy') {
    return (
      <>
        {/* Efek Mata Berbinar & Pipi Merona (Blush) di lapisan wajah */}
        <div
          aria-hidden="true"
          style={{ top: `${faceTopPercent}%` }}
          className="pointer-events-none absolute left-1/2 z-20 flex w-[48%] -translate-x-1/2 flex-col items-center"
        >
          {/* Kilau mata berbinar emas */}
          <div className="flex w-[64%] justify-between">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 animate-pulse fill-amber-200 drop-shadow-[0_0_6px_rgba(251,191,36,0.95)]">
              <path d="M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2L12 1z" />
            </svg>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 animate-pulse fill-amber-200 drop-shadow-[0_0_6px_rgba(251,191,36,0.95)]">
              <path d="M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2L12 1z" />
            </svg>
          </div>
          {/* Pipi merona (blush) */}
          <div className="mt-1.5 flex w-[76%] justify-between">
            <span className="animate-blush-pulse h-2.5 w-5 rounded-full bg-rose-400/75 blur-[2px]" />
            <span className="animate-blush-pulse h-2.5 w-5 rounded-full bg-rose-400/75 blur-[2px]" />
          </div>
        </div>

        {/* Bintang Emas Berputar Mengelilingi Karakter (SVG Orbit Ring) */}
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="animate-orbit-stars pointer-events-none absolute top-[6%] left-1/2 z-30 h-[66%] w-[78%] -translate-x-1/2 opacity-90"
        >
          <path
            d="M60 4l2.4 5.2L68 10l-4 3.9.9 5.6L60 16.9l-4.9 2.6.9-5.6-4-3.9 5.6-.8L60 4z"
            fill="#FCD34D"
          />
          <path
            d="M110 56l1.8 3.9 4.3.6-3.1 3 .7 4.3-3.7-2-3.7 2 .7-4.3-3.1-3 4.3-.6L110 56z"
            fill="#FBBF24"
          />
          <path
            d="M12 64l1.8 3.9 4.3.6-3.1 3 .7 4.3-3.7-2-3.7 2 .7-4.3-3.1-3 4.3-.6L12 64z"
            fill="#FDE68A"
          />
          <circle cx="95" cy="24" r="2.5" fill="#F9A8D4" />
          <circle cx="24" cy="28" r="2.5" fill="#C4B5FD" />
        </svg>

        {/* Balon Ekspresi Bahagia Besar di dekat kepala */}
        <div
          aria-hidden="true"
          className={`animate-emotion-pop pointer-events-none absolute z-30 flex items-center gap-1.5 rounded-full border border-amber-300/90 bg-gradient-to-r from-emerald-950/95 via-[#181B48]/95 to-amber-950/95 shadow-[0_0_20px_rgba(251,191,36,0.65)] ${
            size === 'lg'
              ? '-top-2 right-0 px-3 py-1.5 text-xs sm:top-2 sm:-right-2'
              : '-top-5 -right-3 px-2 py-1 text-[10px]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-amber-300" fill="none">
            <circle cx="12" cy="12" r="10" fill="#F59E0B" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 10h.01M16 10h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M8.5 14.2c1 1.6 2.3 2.3 3.5 2.3s2.5-.7 3.5-2.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="whitespace-nowrap font-bold text-amber-200">
            {size === 'lg' ? 'Wah, Benar!' : 'Hebat!'}
          </span>
        </div>
      </>
    );
  }

  if (reactionState === 'wrong') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute z-30 flex items-start gap-1.5 ${
          size === 'lg' ? 'top-2 right-1 sm:top-4 sm:right-2' : '-top-5 -right-2'
        }`}
      >
        {/* Ikon Tanda Tanya Besar (❓) */}
        <span
          className={`animate-emotion-question flex items-center justify-center rounded-full border-2 border-rose-300/90 bg-rose-950/95 font-extrabold text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.7)] ${
            size === 'lg' ? 'h-11 w-11 text-xl' : 'h-8 w-8 text-base'
          }`}
        >
          ?
        </span>

        {/* Tetes Keringat Kartun SVG di samping kepala */}
        <svg
          viewBox="0 0 24 32"
          className={`animate-sweat-drop drop-shadow-[0_2px_6px_rgba(56,189,248,0.85)] ${
            size === 'lg' ? 'mt-2 h-7 w-5' : 'mt-1 h-5 w-4'
          }`}
        >
          <path
            d="M12 2C12 2 4 13.5 4 20.5C4 25.2 7.6 29 12 29C16.4 29 20 25.2 20 20.5C20 13.5 12 2 12 2Z"
            fill="#38BDF8"
            stroke="#E0F2FE"
            strokeWidth="1.8"
          />
          <path d="M9.5 18.5C9.5 21 10.5 23 12 24" stroke="#E0F2FE" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`animate-emotion-pop pointer-events-none absolute z-30 ${
        size === 'lg' ? 'top-2 right-2 sm:top-4 sm:right-4' : '-top-4 -right-2'
      }`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-300/90 bg-purple-950/95 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.85)]">
        <Lightbulb className="h-5 w-5 fill-amber-300/40" />
      </span>
    </div>
  );
};

interface MascotAndCharacterProps {
  speaker: CharacterId;
  challengeId: string;
  challengeType: ChallengeType;
  reactionState: CharacterReactionState;
  isActivelySpeaking: boolean;
  isDimmedByOtherSpeaker: boolean;
  onSpeakingChange: (speaking: boolean) => void;
  soundEnabled: boolean;
  customAssets: Partial<Record<AssetKey, string>>;
  quickChatReaction?: QuickChatReaction | null;
}

export const MascotAndCharacter: React.FC<MascotAndCharacterProps> = ({
  speaker,
  challengeId,
  challengeType,
  reactionState,
  isActivelySpeaking,
  isDimmedByOtherSpeaker,
  onSpeakingChange,
  soundEnabled,
  customAssets,
  quickChatReaction = null,
}) => {
  const activeSpeakerId: CharacterId =
    speaker === 'fox' || speaker === 'wiseOwl' || speaker === 'wingedCat' || speaker === 'crystalChameleon'
      ? 'aisyah'
      : speaker;
  const profile = CHARACTERS[activeSpeakerId];
  const expression = mapReactionToExpression(reactionState);
  const { url: speakerAssetUrl } = resolveCharacterExpressionUrl(
    activeSpeakerId,
    expression,
    customAssets
  );
  const { cheer, isCheering, triggerCheer } = useArabicCheer(
    activeSpeakerId,
    soundEnabled,
    onSpeakingChange
  );
  const [clickPulseKey, setClickPulseKey] = useState(0);

  const speakingNow = isActivelySpeaking || isCheering;

  const handleCharacterClick = () => {
    setClickPulseKey((prev) => prev + 1);
    triggerCheer('companionChime');
  };

  // Gerakan natural & halus tanpa miring aneh (termasuk reaksi Quick Chat)
  const quickChatAnimClass = quickChatReaction
    ? quickChatReaction.animStyle === 'nod'
      ? 'animate-gentle-nod'
      : 'animate-bouncy-jump'
    : null;

  const characterMotionClass =
    reactionState === 'happy'
      ? 'animate-bouncy-jump'
      : reactionState === 'wrong'
        ? 'animate-character-shake'
        : quickChatAnimClass ||
          (speakingNow ? 'animate-gentle-nod' : 'animate-natural-breathe');

  // Sorotan cahaya saat berbicara / redup jika salah atau karakter lain sedang berbicara
  const lightingClass =
    reactionState === 'wrong'
      ? 'brightness-[0.72] saturate-[0.82]'
      : isDimmedByOtherSpeaker
        ? 'opacity-50 brightness-[0.72]'
        : speakingNow
          ? 'brightness-110 drop-shadow-[0_0_28px_rgba(251,191,36,0.55)]'
          : 'brightness-100';

  const expressionLabel =
    reactionState === 'happy'
      ? 'Ekspresi Bahagia'
      : reactionState === 'wrong'
        ? 'Berpikir / Kaget'
        : reactionState === 'hint'
          ? 'Memberi Petunjuk'
          : speakingNow
            ? 'Aktif Berbicara'
            : 'Siap Memandu';

  return (
    <div className="relative flex min-h-[280px] flex-col justify-end lg:min-h-[400px]">
      {/* Gelembung Balasan Quick Chat atau Ucapan Bahasa Arab */}
      {quickChatReaction ? (
        <div
          key={`qc-bubble-${quickChatReaction.nonce}`}
          role="status"
          className="animate-character-pop mb-3 inline-flex max-w-xs flex-col rounded-xl border border-emerald-300/65 bg-[#0A142D]/95 px-4 py-2.5 text-white shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-300">
            <span>{profile.name} Menjawab:</span>
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <p lang="ar" dir="rtl" className="font-arabic mt-0.5 text-right text-xl font-bold text-amber-100">
            {quickChatReaction.replyArabic}
          </p>
          <p className="text-xs text-slate-300">
            {quickChatReaction.replyTransliteration} ·{' '}
            <span className="text-emerald-300">{quickChatReaction.replyMeaning}</span>
          </p>
        </div>
      ) : (
        cheer && (
          <div
            role="status"
            className="animate-character-pop mb-3 inline-flex max-w-xs flex-col rounded-xl border border-amber-300/60 bg-[#0A102B]/95 px-4 py-2.5 text-white shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-300">
              <span>{profile.name} Menyemangati:</span>
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <p lang="ar" dir="rtl" className="font-arabic mt-0.5 text-right text-xl font-bold text-amber-100">
              {cheer.arabic}
            </p>
            <p className="text-xs text-slate-300">
              {cheer.transliteration} · <span className="text-emerald-300">{cheer.meaning}</span>
            </p>
          </div>
        )
      )}

      {/* Kartu info pembicara ringkas */}
      <div
        className={`mb-3 inline-flex max-w-xs flex-col rounded-xl border px-4 py-2.5 backdrop-blur-md transition-all duration-300 ${
          speakingNow
            ? 'border-amber-300/80 bg-[#121A44]/95 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
            : 'border-amber-400/25 bg-[#090E26]/85'
        }`}
      >
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-amber-300/90">
          <span>{profile.roleTitle}</span>
          <span
            className={`text-[11px] font-semibold ${
              speakingNow
                ? 'text-amber-200'
                : reactionState === 'happy'
                  ? 'text-emerald-300'
                  : reactionState === 'wrong'
                    ? 'text-rose-300'
                    : 'text-purple-200'
            }`}
          >
            {expressionLabel}
          </span>
        </div>
        <div className="font-display text-lg font-bold text-white">{profile.name}</div>
      </div>

      {/* Panggung Karakter Pembicara */}
      <div
        key={`${challengeId}-${activeSpeakerId}-${clickPulseKey}`}
        className="animate-character-pop relative flex items-end justify-center sm:justify-start"
      >
        <button
          type="button"
          onClick={handleCharacterClick}
          title={`Klik ${profile.name} untuk ucapan semangat bahasa Arab`}
          aria-label={`Klik ${profile.name} untuk mendengarkan ucapan semangat bahasa Arab`}
          className="group relative h-[250px] w-[210px] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 sm:h-[320px] sm:w-[270px] lg:h-[350px] lg:w-[300px]"
        >
          {/* Sorotan Cahaya (Spotlight Glow) saat Karakter Aktif Berbicara atau Disorot Kursor */}
          {!isDimmedByOtherSpeaker && reactionState !== 'wrong' && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-4 z-0 rounded-full transition-opacity duration-300 ${
                speakingNow
                  ? 'bg-radial from-amber-300/35 via-purple-400/18 to-transparent opacity-100 blur-2xl'
                  : 'bg-radial from-purple-400/18 via-indigo-500/10 to-transparent opacity-70 blur-xl group-hover:from-amber-300/42 group-hover:via-purple-400/22 group-hover:opacity-100 group-hover:blur-2xl'
              }`}
            />
          )}

          {/* Lapisan Efek Ekspresi SVG (Mata Berbinar, Blush, Bintang Orbit, Tanda Tanya, Keringat, Lampu) */}
          <ExpressionEffectsOverlay reactionState={reactionState} size="lg" faceTopPercent={21} />

          {/* Percikan bintang emas saat jawaban benar atau reaksi Quick Chat sparkle */}
          {(reactionState === 'happy' || quickChatReaction?.animStyle === 'sparkle') &&
            STAR_SPARKS.slice(0, 5).map((spark, idx) => (
              <svg
                key={`char-spark-${challengeId}-${quickChatReaction?.nonce || 0}-${idx}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={
                  {
                    '--tx': spark.tx,
                    '--ty': spark.ty,
                    animationDelay: spark.delay,
                  } as React.CSSProperties
                }
                className="animate-star-burst pointer-events-none absolute top-1/4 left-1/2 z-30 h-5 w-5 -translate-x-1/2 fill-amber-300 text-amber-100 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]"
              >
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
              </svg>
            ))}

          {/* Gerakan Spesifik Shameem: Lentera berayun seperti bandul (transform-origin: top center) */}
          {(activeSpeakerId === 'shameem' || challengeType === 'lantern_vocab') &&
            reactionState !== 'wrong' && (
              <div
                aria-hidden="true"
                className="animate-lantern-pendulum pointer-events-none absolute left-1/2 bottom-12 z-20 -ml-14 h-36 w-28"
              >
                <div className="h-full w-full rounded-full bg-radial from-amber-300/60 via-amber-500/20 to-transparent blur-xl" />
                {activeSpeakerId === 'shameem' && (
                  <div className="mx-auto mt-10 h-14 w-14 rounded-full bg-radial from-amber-100/75 via-amber-400/35 to-transparent blur-md" />
                )}
              </div>
            )}

          {/* Gerakan Spesifik Aisyah: Bola Kristal memancarkan denyut cahaya ungu */}
          {(activeSpeakerId === 'aisyah' || reactionState === 'hint') &&
            reactionState !== 'wrong' && (
              <>
                <div
                  aria-hidden="true"
                  className="animate-crystal-pulse pointer-events-none absolute right-2 bottom-16 z-0 h-48 w-48 rounded-full bg-radial from-purple-400/60 via-fuchsia-500/25 to-transparent blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="animate-crystal-pulse pointer-events-none absolute right-9 bottom-24 z-20 h-24 w-24 rounded-full bg-radial from-fuchsia-200/80 via-purple-400/30 to-transparent blur-md"
                />
              </>
            )}

          {/* Potret Karakter 3D dengan Animasi Hover Bersinar & Berputar Perlahan */}
          <div className="character-hover-stage relative z-10 h-full w-full">
            <img
              key={`${activeSpeakerId}-${expression}-${reactionState}-${quickChatReaction?.nonce || 0}`}
              src={speakerAssetUrl}
              alt={`${profile.name} - ${profile.roleTitle}`}
              referrerPolicy="no-referrer"
              style={{ transformOrigin: 'bottom center' }}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_18px_32px_rgba(3,5,18,0.92)] transition-all duration-300 ${lightingClass} ${characterMotionClass}`}
            />
          </div>
        </button>
      </div>
    </div>
  );
};

interface CornerFoxMascotProps {
  mascotMood: MascotMood;
  reactionState: CharacterReactionState;
  mascotLine: string;
  isDimmedByOtherSpeaker: boolean;
  onSpeakingChange: (speaking: boolean) => void;
  soundEnabled: boolean;
  onFoxClicked: () => void;
  customAssets: Partial<Record<AssetKey, string>>;
}

/**
 * Rubah Magis Najm dengan:
 * - Gerakan bernapas halus, lompat membal mulus tanpa miring aneh, dan getaran 4px saat salah
 * - Lapisan SVG Mata Berkedip periodik + Telinga & Ekor bergerak lembut
 * - Efek ekspresi nyata (bintang berputar, blush, tanda tanya, tetes keringat)
 */
export const CornerFoxMascot: React.FC<CornerFoxMascotProps> = ({
  mascotMood,
  reactionState,
  mascotLine,
  isDimmedByOtherSpeaker,
  onSpeakingChange,
  soundEnabled,
  onFoxClicked,
  customAssets,
}) => {
  const foxExpression: CharacterExpression =
    mascotMood === 'happy' || mascotMood === 'clicked' || reactionState === 'happy'
      ? 'happy'
      : mascotMood === 'confused' || reactionState === 'wrong'
        ? 'thinking'
        : 'normal';

  const { url: foxAssetUrl } = resolveCharacterExpressionUrl('fox', foxExpression, customAssets);
  const { cheer, isCheering, triggerCheer } = useArabicCheer(
    'fox',
    soundEnabled,
    onSpeakingChange
  );
  const [spinNonce, setSpinNonce] = useState(0);

  const effectiveReaction: CharacterReactionState =
    mascotMood === 'happy'
      ? 'happy'
      : mascotMood === 'confused'
        ? 'wrong'
        : reactionState;

  const foxAnimationClass =
    mascotMood === 'happy'
      ? 'animate-fox-happy'
      : mascotMood === 'clicked'
        ? 'animate-fox-clicked'
        : mascotMood === 'confused'
          ? 'animate-fox-confused'
          : isCheering
            ? 'animate-gentle-nod'
            : 'animate-fox-idle';

  const lightingClass =
    effectiveReaction === 'wrong'
      ? 'brightness-[0.74] saturate-[0.82]'
      : isDimmedByOtherSpeaker && !isCheering
        ? 'opacity-55 brightness-[0.72]'
        : isCheering
          ? 'brightness-110 drop-shadow-[0_0_22px_rgba(251,191,36,0.65)]'
          : '';

  const handleFoxClick = () => {
    setSpinNonce((prev) => prev + 1);
    triggerCheer('foxPlayful');
    onFoxClicked();
  };

  return (
    <div className="relative z-20 flex flex-row items-end gap-3">
      {/* Tombol Rubah Magis Interaktif + Lapisan Mata Berkedip / Telinga / Ekor / Ekspresi */}
      <button
        type="button"
        onClick={handleFoxClick}
        title="Klik Najm si Rubah Magis!"
        aria-label="Klik Najm si Rubah Magis untuk melompat ceria dan mengucapkan semangat bahasa Arab"
        className="group pointer-events-auto relative h-24 w-24 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-28 sm:w-28"
      >
        {/* Sorotan cahaya saat Rubah berbicara atau disentuh kursor */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-2.5 z-0 rounded-full bg-radial from-amber-300/45 via-purple-400/20 to-transparent blur-xl transition-opacity duration-300 ${
            isCheering ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />

        {/* Efek Ekor Mengayun Halus SVG di sisi ekor Rubah */}
        {effectiveReaction !== 'wrong' && (
          <svg
            viewBox="0 0 40 40"
            aria-hidden="true"
            className="animate-fox-tail-swish pointer-events-none absolute bottom-[18%] -left-2 z-0 h-11 w-11 opacity-85"
          >
            <path
              d="M32 32 C18 32 8 22 10 10 C15 16 22 18 32 24 Z"
              fill="#7DD3FC"
              fillOpacity="0.28"
            />
            <circle cx="13" cy="14" r="2.2" fill="#FDE68A" />
          </svg>
        )}

        {/* Efek Telinga Bergerak (Kilau gerak di ujung telinga Rubah) */}
        {!customAssets.fox && effectiveReaction !== 'wrong' && (
          <div
            aria-hidden="true"
            className="animate-fox-ear-twitch pointer-events-none absolute top-[6%] left-1/2 z-20 flex w-[68%] -translate-x-1/2 justify-between"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-sky-300/60 blur-[1px]" />
            <span className="h-2.5 w-2.5 rounded-full bg-sky-300/60 blur-[1px]" />
          </div>
        )}

        {/* Mata Berkedip Periodik SVG pada wajah Rubah */}
        {!customAssets.fox && effectiveReaction === 'normal' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[39%] left-[53%] z-20 flex w-[34%] -translate-x-1/2 justify-between"
          >
            <span className="animate-animal-blink h-3 w-3 rounded-b-full bg-[#D98A4E]/95 shadow-sm" />
            <span className="animate-animal-blink h-3 w-3 rounded-b-full bg-[#D98A4E]/95 shadow-sm" />
          </div>
        )}

        <ExpressionEffectsOverlay reactionState={effectiveReaction} size="sm" faceTopPercent={34} />

        {(mascotMood === 'happy' || mascotMood === 'clicked') &&
          STAR_SPARKS.map((spark, idx) => (
            <svg
              key={`${spinNonce}-${mascotMood}-${idx}`}
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={
                {
                  '--tx': spark.tx,
                  '--ty': spark.ty,
                  animationDelay: spark.delay,
                } as React.CSSProperties
              }
              className="animate-star-burst pointer-events-none absolute top-1/3 left-1/2 z-30 h-5 w-5 -translate-x-1/2 fill-amber-300 text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]"
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
            </svg>
          ))}

        <div className="character-hover-stage relative z-10 h-full w-full">
          <img
            key={`${mascotMood}-${foxExpression}-${spinNonce}`}
            src={foxAssetUrl}
            alt="Najm si Rubah Magis berkalung bintang"
            referrerPolicy="no-referrer"
            style={{ transformOrigin: 'bottom center' }}
            className={`h-full w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(3,5,18,0.92)] transition-all duration-300 ${lightingClass} ${foxAnimationClass}`}
          />
        </div>
      </button>

      {/* Balon Ucapan & Status Najm di sisi kanan Rubah agar ringkas & tidak menutupi tombol lain */}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        {cheer && (
          <div
            role="status"
            className="animate-character-pop max-w-[240px] rounded-xl border border-amber-300/70 bg-[#0A1130]/95 px-3 py-2 text-white shadow-xl backdrop-blur-md"
          >
            <p lang="ar" dir="rtl" className="font-arabic text-right text-lg font-bold text-amber-200">
              {cheer.arabic}
            </p>
            <p className="text-[11px] text-slate-200">
              {cheer.transliteration} · <span className="text-emerald-300">{cheer.meaning}</span>
            </p>
          </div>
        )}

        <div
          aria-live="polite"
          className={`max-w-[260px] rounded-xl border px-3 py-2 text-xs leading-snug shadow-xl backdrop-blur-md transition-all duration-200 ${
            mascotMood === 'happy'
              ? 'border-emerald-400/70 bg-emerald-950/90 text-emerald-100'
              : mascotMood === 'confused'
                ? 'border-rose-400/70 bg-rose-950/90 text-rose-100'
                : mascotMood === 'clicked' || isCheering
                  ? 'border-amber-300/75 bg-purple-950/95 text-amber-100'
                  : 'border-amber-300/40 bg-[#080D24]/90 text-amber-100'
          }`}
        >
          <div className="mb-0.5 flex items-center gap-1.5 font-semibold">
            {mascotMood === 'happy' && (
              <>
                <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span>Najm Melompat Girang!</span>
              </>
            )}
            {mascotMood === 'clicked' && (
              <>
                <Sparkles className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
                <span>Najm Melompat Ceria!</span>
              </>
            )}
            {mascotMood === 'confused' && <span>Najm Sedang Bingung!</span>}
            {mascotMood === 'idle' && (
              <span className="text-amber-300">
                {isCheering ? 'Najm Berbicara!' : 'Najm si Rubah (Klik aku!)'}
              </span>
            )}
          </div>
          <p>{mascotLine}</p>
        </div>
      </div>
    </div>
  );
};

interface CompanionCreatureProps {
  creatureId: 'wiseOwl' | 'wingedCat' | 'crystalChameleon';
  reactionState: CharacterReactionState;
  isDimmedByOtherSpeaker: boolean;
  onSpeakingChange: (speaking: boolean) => void;
  soundEnabled: boolean;
  customAssets: Partial<Record<AssetKey, string>>;
  className?: string;
}

export const InteractiveCompanionCreature: React.FC<CompanionCreatureProps> = ({
  creatureId,
  reactionState,
  isDimmedByOtherSpeaker,
  onSpeakingChange,
  soundEnabled,
  customAssets,
  className = '',
}) => {
  const profile = CHARACTERS[creatureId];
  const expression = mapReactionToExpression(reactionState);
  const { url: assetUrl } = resolveCharacterExpressionUrl(
    creatureId,
    expression,
    customAssets
  );
  const { cheer, isCheering, triggerCheer } = useArabicCheer(
    creatureId,
    soundEnabled,
    onSpeakingChange
  );
  const [bounceKey, setBounceKey] = useState(0);

  const idleAnimClass =
    creatureId === 'wiseOwl'
      ? 'animate-owl-nod'
      : creatureId === 'wingedCat'
        ? 'animate-winged-cat-figure8'
        : 'animate-chameleon-idle';

  const activeAnimClass =
    reactionState === 'happy'
      ? 'animate-bouncy-jump'
      : reactionState === 'wrong'
        ? 'animate-character-shake'
        : isCheering
          ? 'animate-gentle-nod'
          : idleAnimClass;

  const lightingClass =
    reactionState === 'wrong'
      ? 'brightness-[0.72] saturate-[0.82]'
      : isDimmedByOtherSpeaker && !isCheering
        ? 'opacity-50 brightness-[0.72]'
        : isCheering
          ? 'brightness-110 drop-shadow-[0_0_20px_rgba(251,191,36,0.65)]'
          : 'opacity-90';

  const handleClick = () => {
    setBounceKey((prev) => prev + 1);
    triggerCheer('companionChime');
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {cheer && (
        <div
          role="status"
          className="animate-character-pop absolute -top-20 right-0 z-40 w-48 rounded-xl border border-amber-300/60 bg-[#0A1130]/95 px-3 py-2 text-white shadow-xl backdrop-blur-md"
        >
          <div className="text-[10px] font-semibold text-amber-300">{profile.name}</div>
          <p lang="ar" dir="rtl" className="font-arabic text-right text-base font-bold text-amber-100">
            {cheer.arabic}
          </p>
          <p className="text-[11px] text-slate-300">{cheer.meaning}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        title={`Klik ${profile.name} (${profile.roleTitle})`}
        aria-label={`Klik ${profile.name} untuk ucapan penyemangat bahasa Arab`}
        className="group relative h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-2.5 z-0 rounded-full bg-radial from-amber-300/45 via-purple-400/22 to-transparent blur-lg transition-opacity duration-300 ${
            isCheering ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />

        <ExpressionEffectsOverlay
          reactionState={reactionState}
          size="sm"
          faceTopPercent={creatureId === 'wiseOwl' ? 28 : 26}
        />

        {/* Kelopak mata berkedip periodik SVG khusus Burung Hantu */}
        {creatureId === 'wiseOwl' && reactionState === 'normal' && !customAssets.wiseOwl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[28%] left-1/2 z-20 flex w-[46%] -translate-x-1/2 justify-between"
          >
            <span className="animate-animal-blink h-2.5 w-3.5 rounded-b-full bg-[#C79C63]/90" />
            <span className="animate-animal-blink h-2.5 w-3.5 rounded-b-full bg-[#C79C63]/90" />
          </div>
        )}

        {/* Mata berkedip periodik khusus Kucing Bersayap */}
        {creatureId === 'wingedCat' && reactionState === 'normal' && !customAssets.wingedCat && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[35%] left-[63%] z-20 flex w-[18%] -translate-x-1/2 justify-between"
          >
            <span className="animate-animal-blink h-2 w-2.5 rounded-b-full bg-[#D8A878]/90" />
            <span className="animate-animal-blink h-2 w-2.5 rounded-b-full bg-[#D8A878]/90" />
          </div>
        )}

        <div className="character-hover-stage relative z-10 h-full w-full">
          <img
            key={`${bounceKey}-${expression}-${reactionState}`}
            src={assetUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            style={{
              transformOrigin: creatureId === 'wingedCat' ? 'center' : 'bottom center',
            }}
            className={`h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(3,5,18,0.85)] transition-all duration-300 ${lightingClass} ${activeAnimClass}`}
          />
        </div>
      </button>
    </div>
  );
};
