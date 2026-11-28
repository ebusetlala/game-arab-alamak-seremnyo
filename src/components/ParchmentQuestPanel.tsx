import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Flame,
  RotateCcw,
  ScrollText,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Challenge, VocabOption } from '../types/game';
import { speakArabic } from '../utils/audio';

interface ParchmentQuestPanelProps {
  levelTitle: string;
  challenge: Challenge;
  challengeIndex: number;
  totalChallenges: number;
  arabicFont: 'amiri' | 'naskh';
  onToggleArabicFont: () => void;
  onSuccess: (rewardCoins: number) => void;
  onMistake: () => void;
  onNext: () => void;
  onCrystalHint: () => void;
  onSpeakingPromptChange?: (speaking: boolean) => void;
  topPerch?: React.ReactNode;
}

export const ParchmentQuestPanel: React.FC<ParchmentQuestPanelProps> = ({
  levelTitle,
  challenge,
  challengeIndex,
  totalChallenges,
  arabicFont,
  onToggleArabicFont,
  onSuccess,
  onMistake,
  onNext,
  onCrystalHint,
  onSpeakingPromptChange,
  topPerch,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [placedFragments, setPlacedFragments] = useState<string[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [status, setStatus] = useState<'pending' | 'wrong' | 'solved'>('pending');
  const [activeSpeakTarget, setActiveSpeakTarget] = useState<string | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOptionId(null);
    setPlacedFragments([]);
    setHintVisible(false);
    setStatus('pending');
    setActiveSpeakTarget(null);
    setSpeechNotice(null);
  }, [challenge.id]);

  const arabicFontClass = arabicFont === 'amiri' ? 'font-arabic' : 'font-arabic-naskh';

  const handleSpeak = (text: string, targetKey: string) => {
    setSpeechNotice(null);
    const ok = speakArabic(text, {
      speakerId: challenge.speaker,
      onStart: () => {
        setActiveSpeakTarget(targetKey);
        onSpeakingPromptChange?.(true);
      },
      onEnd: () => {
        setActiveSpeakTarget((prev) => (prev === targetKey ? null : prev));
        onSpeakingPromptChange?.(false);
      },
      onBlocked: (message) => {
        setActiveSpeakTarget(null);
        onSpeakingPromptChange?.(false);
        setSpeechNotice(message);
      },
      onUnavailable: () => {
        setActiveSpeakTarget(null);
        onSpeakingPromptChange?.(false);
        setSpeechNotice(
          'Audio tidak dapat diputar. Periksa koneksi internet atau izin suara browser Anda.'
        );
      },
    });
    if (!ok) {
      setActiveSpeakTarget(null);
      onSpeakingPromptChange?.(false);
    }
  };

  const handleToggleCrystal = () => {
    if (!hintVisible) {
      onCrystalHint();
    }
    setHintVisible((prev) => !prev);
  };

  // Handler untuk soal pilihan ganda (Sorotan Lentera & Dialog Interaktif)
  const handleSelectOption = (option: VocabOption) => {
    if (status === 'solved') return;
    setSelectedOptionId(option.id);
    if (option.id === challenge.correctOptionId) {
      setStatus('solved');
      onSuccess(challenge.rewardCoins);
    } else {
      setStatus('wrong');
      onMistake();
    }
  };

  // Handler untuk soal Gulungan Perkamen Kareem (menyusun potongan kata Arab)
  const availablePool = (challenge.scrambledFragments || []).filter((frag) => {
    const totalCount = (challenge.scrambledFragments || []).filter((x) => x === frag).length;
    const usedCount = placedFragments.filter((x) => x === frag).length;
    return usedCount < totalCount;
  });

  const handleAddFragment = (frag: string) => {
    if (status === 'solved') return;
    setStatus('pending');
    setPlacedFragments((prev) => [...prev, frag]);
  };

  const handleRemoveFragment = (indexToRemove: number) => {
    if (status === 'solved') return;
    setStatus('pending');
    setPlacedFragments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleResetScroll = () => {
    if (status === 'solved') return;
    setStatus('pending');
    setPlacedFragments([]);
  };

  const handleCheckScrollOrder = () => {
    if (!challenge.orderedFragments || status === 'solved') return;
    const isCorrect =
      placedFragments.length === challenge.orderedFragments.length &&
      placedFragments.every((word, idx) => word === challenge.orderedFragments?.[idx]);

    if (isCorrect) {
      setStatus('solved');
      onSuccess(challenge.rewardCoins);
    } else {
      setStatus('wrong');
      onMistake();
    }
  };

  return (
    <section
      aria-label="Panel Misi Perkamen"
      className="relative flex flex-col justify-between pt-8 sm:pt-10"
    >
      {topPerch && (
        <div className="pointer-events-auto absolute -top-6 right-5 z-20 sm:-top-8 sm:right-8">
          {topPerch}
        </div>
      )}

      {/* Penggulung atas perkamen */}
      <div
        aria-hidden="true"
        className="mx-3 h-4 rounded-t-full border border-[#7C582B] bg-gradient-to-b from-[#B48A4E] via-[#8F6532] to-[#5D3F1C] shadow-md"
      />

      {/* Lembaran perkamen kuno */}
      <div className="parchment-surface relative rounded-xl border-2 border-[#A67C46] px-5 py-6 text-[#2C1D11] sm:px-7 sm:py-7">
        {/* Baris metadata bersih tanpa pill */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#9E7742]/30 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6E4B23]">
            <span>{levelTitle}</span>
            <span aria-hidden="true">·</span>
            <span>
              Misi {challengeIndex + 1} dari {totalChallenges}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#8B3E09]">{challenge.stageBadge}</span>
          </div>

          <button
            type="button"
            onClick={onToggleArabicFont}
            className="cursor-pointer whitespace-nowrap rounded-md border border-[#9E7742]/40 bg-[#EAD5AF]/70 px-2.5 py-1 text-xs font-semibold text-[#4B3116] transition-colors hover:bg-[#E1C593]"
          >
            Font: {arabicFont === 'amiri' ? 'Amiri' : 'Noto Naskh'}
          </button>
        </div>

        {/* Narasi Misteri */}
        <p className="mb-2 text-sm leading-relaxed text-[#54391F]">{challenge.storyIntro}</p>

        {challenge.lanternTargetLabel && (
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#8A4D09]">
            <Flame className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Sorotan Lentera: {challenge.lanternTargetLabel}</span>
          </div>
        )}

        <h2 className="mb-4 text-base font-bold leading-snug text-[#26170C] sm:text-lg">
          {challenge.questionPrompt}
        </h2>

        {/* Blok Teks Arab Utama (kecuali jika soal tipe gulungan yang harus disusun dulu, tampilkan setelah benar atau tampilkan terjemahan target) */}
        <div className="mb-5 rounded-xl border border-[#A67C46]/45 bg-[#FFF9EE]/80 px-4 py-4">
          {challenge.type === 'scroll_arrange' && status !== 'solved' ? (
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-semibold text-[#7A5226]">Target Kalimat Gerbang:</div>
                <div className="text-base font-bold text-[#2C1D11]">
                  "{challenge.expectedTranslation}"
                </div>
              </div>
              <button
                type="button"
                data-tutorial="speak-arabic-btn"
                onClick={() => handleSpeak(challenge.arabicPrompt, 'prompt')}
                aria-pressed={activeSpeakTarget === 'prompt'}
                className={`inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all ${
                  activeSpeakTarget === 'prompt'
                    ? 'border-amber-600 bg-amber-200 text-amber-950 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                    : 'border-[#8E6530]/40 bg-[#F3E2C1] text-[#3C2610] hover:bg-[#EBD1A0]'
                }`}
              >
                <Volume2
                  className={`h-4 w-4 ${
                    activeSpeakTarget === 'prompt'
                      ? 'animate-pulse text-amber-700'
                      : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">
                  {activeSpeakTarget === 'prompt' ? 'Memutar Suara...' : 'Dengar Petunjuk Suara'}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p
                  lang="ar"
                  dir="rtl"
                  className={`${arabicFontClass} text-right text-2xl font-bold text-[#1E130B] sm:text-3xl`}
                >
                  {challenge.arabicPrompt}
                </p>
                <p className="mt-1 text-xs font-medium italic text-[#6D4D2B]">
                  {challenge.transliteration}
                </p>
              </div>
              <button
                type="button"
                data-tutorial="speak-arabic-btn"
                onClick={() => handleSpeak(challenge.arabicPrompt, 'prompt')}
                aria-pressed={activeSpeakTarget === 'prompt'}
                className={`inline-flex cursor-pointer shrink-0 items-center justify-center gap-2 self-end rounded-lg border px-4 py-2 text-xs font-semibold transition-all sm:self-center ${
                  activeSpeakTarget === 'prompt'
                    ? 'border-amber-600 bg-amber-200 text-amber-950 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                    : 'border-[#8E6530]/40 bg-[#F3E2C1] text-[#3C2610] hover:bg-[#EBD1A0]'
                }`}
              >
                <Volume2
                  className={`h-4 w-4 ${
                    activeSpeakTarget === 'prompt'
                      ? 'animate-pulse text-amber-700'
                      : ''
                  }`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">
                  {activeSpeakTarget === 'prompt' ? 'Melafalkan...' : 'Dengarkan Arab'}
                </span>
              </button>
            </div>
          )}
          {speechNotice && (
            <p
              role="status"
              aria-live="polite"
              className="mt-2.5 rounded-lg border border-rose-500/35 bg-rose-100/90 px-3 py-2 text-xs font-medium text-rose-900"
            >
              {speechNotice}
            </p>
          )}
        </div>

        {/* Tombol Bantuan Bola Kristal Aisyah */}
        <div className="mb-5">
          <button
            type="button"
            data-tutorial="crystal-hint-btn"
            onClick={handleToggleCrystal}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-purple-700/35 bg-purple-900/10 px-4 py-2 text-xs font-bold text-purple-900 transition-colors hover:bg-purple-900/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
          >
            <Eye className="h-4 w-4 text-purple-700" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {hintVisible ? 'Tutup Bola Kristal Aisyah' : 'Bola Kristal Aisyah (Intip Arti)'}
            </span>
          </button>

          {hintVisible && (
            <div className="mt-2.5 rounded-xl border border-purple-700/30 bg-[#F2E9FB] px-4 py-3 text-sm text-[#3B1D5E]">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-purple-800">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Penglihatan Bola Kristal Aisyah</span>
              </div>
              <p className="leading-relaxed">{challenge.crystalHint}</p>
            </div>
          )}
        </div>

        {/* AREA INTERAKSI TANTANGAN */}
        <div data-tutorial="quest-options">
          {(challenge.type === 'lantern_vocab' || challenge.type === 'dialogue_choice') && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(challenge.options || []).map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isCorrectOption = opt.id === challenge.correctOptionId;

              let cardStyle =
                'border-[#A67C46]/50 bg-[#FFFDF8] hover:border-[#8B5A20] hover:bg-[#FAF0DB] text-[#24160B]';
              if (status === 'solved' && isCorrectOption) {
                cardStyle =
                  'border-emerald-700 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-600/30';
              } else if (status === 'wrong' && isSelected && !isCorrectOption) {
                cardStyle = 'border-rose-600 bg-rose-50 text-rose-950';
              }

              return (
                <div
                  key={opt.id}
                  className={`flex flex-col justify-between rounded-xl border-2 p-3.5 transition-all duration-150 ${cardStyle}`}
                >
                  <button
                    type="button"
                    disabled={status === 'solved'}
                    onClick={() => handleSelectOption(opt)}
                    className="w-full cursor-pointer text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-default"
                  >
                    <p
                      lang="ar"
                      dir="rtl"
                      className={`${arabicFontClass} text-xl font-bold leading-loose sm:text-2xl`}
                    >
                      {opt.arabic}
                    </p>
                    <p className="mt-1 text-left text-xs font-medium text-[#6B4B29]">
                      {opt.transliteration}
                    </p>
                    {status === 'solved' && (
                      <p className="mt-1 text-left text-xs font-bold text-emerald-800">
                        Arti: {opt.meaning}
                      </p>
                    )}
                  </button>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[#9E7742]/20 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(opt.arabic, opt.id)}
                      aria-pressed={activeSpeakTarget === opt.id}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                        activeSpeakTarget === opt.id
                          ? 'bg-amber-200 text-amber-950 ring-1 ring-amber-500/70'
                          : 'text-[#6E4A21] hover:bg-[#F3E2C1]/70 hover:text-[#2C1D11]'
                      }`}
                    >
                      <Volume2
                        className={`h-3.5 w-3.5 ${
                          activeSpeakTarget === opt.id
                            ? 'animate-pulse text-amber-700'
                            : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {activeSpeakTarget === opt.id ? 'Melafalkan...' : 'Lafalkan'}
                      </span>
                    </button>

                    {status === 'solved' && isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Benar</span>
                      </span>
                    )}
                    {status === 'wrong' && isSelected && !isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Coba lagi</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* AREA INTERAKSI KHUSUS GULUNGAN PERKAMEN KAREEM */}
        {challenge.type === 'scroll_arrange' && (
          <div className="space-y-4">
            {/* Slot Susunan Kalimat (Kanan ke Kiri / RTL alami) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#694722]">
                <span className="flex items-center gap-1.5">
                  <ScrollText className="h-4 w-4" aria-hidden="true" />
                  <span>Susunan di Gerbang Rune (Kanan → Kiri)</span>
                </span>
                {status !== 'solved' && placedFragments.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetScroll}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#8A440F] hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ulangi</span>
                  </button>
                )}
              </div>

              <div
                dir="rtl"
                className="flex min-h-[76px] flex-wrap items-center gap-2.5 rounded-xl border-2 border-dashed border-[#8E6530]/60 bg-[#FAF1DE] p-3.5"
              >
                {placedFragments.length === 0 ? (
                  <span className="text-sm text-[#86643D]">
                    Klik potongan kata Arab di bawah untuk menyusun kalimat pembuka gerbang...
                  </span>
                ) : (
                  placedFragments.map((frag, idx) => (
                    <button
                      key={`${frag}-${idx}`}
                      type="button"
                      disabled={status === 'solved'}
                      onClick={() => handleRemoveFragment(idx)}
                      className={`${arabicFontClass} cursor-pointer rounded-lg border-2 border-[#8B5A20] bg-[#FFFDF8] px-4 py-1.5 text-xl font-bold text-[#24160B] shadow-sm transition-transform hover:-translate-y-0.5 disabled:cursor-default`}
                    >
                      {frag}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Potongan kata teracak */}
            {status !== 'solved' && (
              <div>
                <div className="mb-1.5 text-xs font-semibold text-[#694722]">
                  Potongan Kata Tersedia:
                </div>
                <div dir="rtl" className="flex flex-wrap items-center gap-2.5">
                  {availablePool.map((frag, idx) => (
                    <button
                      key={`${frag}-pool-${idx}`}
                      type="button"
                      onClick={() => handleAddFragment(frag)}
                      className={`${arabicFontClass} cursor-pointer rounded-lg border border-[#9E7742] bg-[#F2DFBA] px-4 py-1.5 text-xl font-bold text-[#2C1D11] transition-all hover:border-[#6F4716] hover:bg-[#E9CE99]`}
                    >
                      {frag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {status !== 'solved' && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={placedFragments.length !== (challenge.orderedFragments || []).length}
                  onClick={handleCheckScrollOrder}
                  className="cursor-pointer rounded-xl bg-[#7C4711] px-5 py-2.5 text-sm font-bold text-amber-50 shadow-sm transition-colors hover:bg-[#61350A] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Buka Segel Gerbang
                </button>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Umpan Balik Salah */}
        {status === 'wrong' && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900"
          >
            <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>
              Belum tepat! Dengarkan pelafalan Arab atau buka Bola Kristal Aisyah untuk petunjuk.
            </span>
          </div>
        )}

        {/* Umpan Balik Benar + Tombol Lanjut */}
        {status === 'solved' && (
          <div
            role="status"
            className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-emerald-700/40 bg-emerald-50 px-4 py-4 text-emerald-950 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Tepat Sekali! (+{challenge.rewardCoins} Koin)</span>
              </div>
              <p className="text-sm text-emerald-900">{challenge.masteryNote}</p>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex cursor-pointer shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800"
            >
              <span className="whitespace-nowrap">
                {challengeIndex + 1 === totalChallenges ? 'Selesaikan Dunia' : 'Misi Berikutnya'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Penggulung bawah perkamen */}
      <div
        aria-hidden="true"
        className="mx-3 h-4 rounded-b-full border border-[#7C582B] bg-gradient-to-b from-[#B48A4E] via-[#8F6532] to-[#5D3F1C] shadow-md"
      />
    </section>
  );
};
