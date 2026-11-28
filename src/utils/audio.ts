import { CharacterId } from '../types/game';

let audioCtx: AudioContext | null = null;
let currentAudio: HTMLAudioElement | null = null;
let playbackToken = 0;
let sequencePaused = false;
let serverTtsAvailable: boolean | null = null;

if (typeof window !== 'undefined') {
  fetch('/api/health')
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { geminiTtsConfigured?: boolean } | null) => {
      serverTtsAvailable = Boolean(data?.geminiTtsConfigured);
    })
    .catch(() => {
      serverTtsAvailable = false;
    });
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export interface CharacterVoiceProfile {
  pitch: number;
  narrationRate: number;
  arabicRate: number;
  /** Kata kunci preferensi nama suara OS/browser agar karakter perempuan & laki-laki terdengar berbeda */
  voiceHints: string[];
}

export const CHARACTER_VOICE_PROFILES: Record<CharacterId, CharacterVoiceProfile> = {
  // Aisyah: bijaksana, hangat, mistis (suara feminin lembut & berwibawa)
  aisyah: {
    pitch: 1.18,
    narrationRate: 0.94,
    arabicRate: 0.88,
    voiceHints: ['female', 'woman', 'gad', 'laila', 'mariam', 'salma', 'zahra', 'siti', 'damayanti'],
  },
  // Kareem: antusias, tegas, cendekiawan muda (suara maskulin bertenaga)
  kareem: {
    pitch: 0.86,
    narrationRate: 1.02,
    arabicRate: 0.92,
    voiceHints: ['male', 'man', 'tarik', 'maged', 'naayf', 'ardi', 'andika'],
  },
  // Shameem: teliti, ramah, penuh rasa ingin tahu (suara seimbang ekspresif)
  shameem: {
    pitch: 1.0,
    narrationRate: 0.98,
    arabicRate: 0.88,
    voiceHints: ['male', 'man', 'tarik', 'ardi', 'daniel', 'rishi'],
  },
  fox: {
    pitch: 1.32,
    narrationRate: 1.06,
    arabicRate: 0.95,
    voiceHints: ['female', 'child', 'samantha', 'laila'],
  },
  wiseOwl: {
    pitch: 0.88,
    narrationRate: 0.9,
    arabicRate: 0.85,
    voiceHints: ['male', 'maged', 'tarik'],
  },
  wingedCat: {
    pitch: 1.35,
    narrationRate: 1.05,
    arabicRate: 0.95,
    voiceHints: ['female', 'laila', 'salma'],
  },
  crystalChameleon: {
    pitch: 1.14,
    narrationRate: 0.98,
    arabicRate: 0.9,
    voiceHints: ['female', 'laila'],
  },
};

function pickExpressiveVoice(
  voices: SpeechSynthesisVoice[],
  langPrefix: string,
  speakerId?: CharacterId
): SpeechSynthesisVoice | undefined {
  const candidates = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
  );
  if (candidates.length === 0) return undefined;

  if (speakerId) {
    const hints = CHARACTER_VOICE_PROFILES[speakerId].voiceHints;
    const hinted = candidates.find((v) =>
      hints.some((h) => v.name.toLowerCase().includes(h))
    );
    if (hinted) return hinted;
  }

  const exact = candidates.find(
    (v) =>
      v.lang.toLowerCase() ===
      `${langPrefix.toLowerCase()}-${langPrefix === 'id' ? 'id' : 'sa'}`
  );
  return exact || candidates[0];
}

export function playSfx(
  type:
    | 'correct'
    | 'wrong'
    | 'coin'
    | 'crystal'
    | 'click'
    | 'foxPlayful'
    | 'companionChime'
    | 'quickChat'
    | 'magicTransition',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType = 'sine',
    gainPeak = 0.11
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'correct') {
    playNote(523.25, 0, 0.14, 'triangle', 0.12);
    playNote(659.25, 0.09, 0.14, 'triangle', 0.12);
    playNote(783.99, 0.18, 0.24, 'triangle', 0.14);
    playNote(1046.5, 0.28, 0.34, 'sine', 0.12);
  } else if (type === 'coin') {
    playNote(987.77, 0, 0.09, 'sine', 0.1);
    playNote(1318.51, 0.08, 0.22, 'sine', 0.11);
  } else if (type === 'wrong') {
    playNote(293.66, 0, 0.18, 'sawtooth', 0.06);
    playNote(233.08, 0.15, 0.28, 'sawtooth', 0.06);
  } else if (type === 'crystal') {
    playNote(587.33, 0, 0.25, 'sine', 0.08);
    playNote(880.0, 0.08, 0.3, 'sine', 0.09);
    playNote(1174.66, 0.16, 0.35, 'sine', 0.07);
  } else if (type === 'foxPlayful') {
    playNote(660, 0, 0.08, 'triangle', 0.11);
    playNote(880, 0.07, 0.09, 'triangle', 0.12);
    playNote(1174.66, 0.14, 0.16, 'sine', 0.11);
  } else if (type === 'companionChime') {
    playNote(783.99, 0, 0.11, 'sine', 0.09);
    playNote(1046.5, 0.08, 0.18, 'triangle', 0.09);
  } else if (type === 'quickChat') {
    playNote(587.33, 0, 0.08, 'triangle', 0.1);
    playNote(880.0, 0.06, 0.14, 'sine', 0.11);
    playNote(1046.5, 0.13, 0.16, 'sine', 0.09);
  } else if (type === 'magicTransition') {
    // 1. Sapuan angin debu bintang magis (filtered noise sweep)
    const sweepDur = 0.85;
    const bufferSize = Math.floor(ctx.sampleRate * sweepDur);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(380, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(760, now + sweepDur);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.048, now + 0.18);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + sweepDur);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);
    noiseSource.stop(now + sweepDur + 0.02);

    // 2. Resonansi portal hangat (nada dasar D3 & A3)
    playNote(146.83, 0, 0.78, 'sine', 0.055);
    playNote(220.0, 0.04, 0.72, 'triangle', 0.035);

    // 3. Arpeggio lonceng sihir tangga nada Hijaz Timur Tengah yang berkilau
    const hijazNotes = [587.33, 739.99, 783.99, 880.0, 1108.73, 1174.66, 1479.98];
    hijazNotes.forEach((freq, idx) => {
      const offset = 0.03 + idx * 0.062;
      playNote(freq, offset, 0.38, 'sine', 0.068 - idx * 0.004);
      if (idx >= 2) {
        playNote(freq * 1.5, offset + 0.02, 0.24, 'sine', 0.024);
      }
    });
  } else {
    playNote(440, 0, 0.06, 'sine', 0.05);
  }
}

export function isSpeechPlaying(): boolean {
  if (currentAudio && !currentAudio.paused && !currentAudio.ended) {
    return true;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking) return true;
    } catch {
      // Abaikan error pemeriksaan speechSynthesis
    }
  }
  return false;
}

/**
 * Memutar vokalisasi ambient halus (gumaman penasaran, helaan napas lembut, atau suara kecil hewan)
 * saat karakter berada dalam keadaan diam (idle) tanpa mengganggu narasi/audio utama.
 */
export function playAmbientVocalization(
  characterId: CharacterId,
  enabled: boolean
): void {
  if (!enabled || isSpeechPlaying()) return;
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
  if (!audioCtx || audioCtx.state !== 'running') return;

  const ctx = audioCtx;
  const now = ctx.currentTime;

  const playFormantGlide = (
    startHz: number,
    midHz: number,
    endHz: number,
    durationSec: number,
    cutoffHz: number,
    peakGain: number,
    wave: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.linearRampToValueAtTime(midHz, now + durationSec * 0.45);
    osc.frequency.linearRampToValueAtTime(endHz, now + durationSec);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + durationSec * 0.24);
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.65, now + durationSec * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  };

  const playSoftSigh = (
    baseHz: number,
    endHz: number,
    durationSec: number,
    breathFreqHz: number
  ) => {
    // Nada vokal menurun lembut
    playFormantGlide(baseHz, (baseHz + endHz) * 0.5, endHz, durationSec, 560, 0.015, 'sine');

    // Lapisan napas lembut terfilter
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      smooth = smooth * 0.85 + white * 0.15;
      data[i] = smooth;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(breathFreqHz, now);
    band.frequency.exponentialRampToValueAtTime(Math.max(260, breathFreqHz * 0.62), now + durationSec);
    band.Q.setValueAtTime(2.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.014, now + durationSec * 0.22);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    noise.connect(band);
    band.connect(nGain);
    nGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + durationSec + 0.03);
  };

  const variantRoll = Math.random();

  if (characterId === 'aisyah') {
    if (variantRoll < 0.58) {
      // Gumaman penasaran lembut Aisyah ("Hmm~?")
      playFormantGlide(315, 362, 344, 0.44, 680, 0.022, 'sine');
    } else {
      // Helaan napas tenang Aisyah
      playSoftSigh(285, 224, 0.58, 620);
    }
  } else if (characterId === 'kareem') {
    if (variantRoll < 0.58) {
      // Gumaman berpikir Kareem ("Hmm...")
      playFormantGlide(162, 184, 172, 0.46, 480, 0.024, 'triangle');
    } else {
      // Helaan napas pelan Kareem
      playSoftSigh(168, 128, 0.54, 440);
    }
  } else if (characterId === 'shameem') {
    if (variantRoll < 0.6) {
      // Gumaman ingin tahu naik nada ("Hmm?")
      playFormantGlide(215, 250, 272, 0.36, 620, 0.022, 'sine');
    } else {
      // Helaan napas santai Shameem
      playSoftSigh(232, 186, 0.52, 520);
    }
  } else if (characterId === 'fox') {
    // Suara kecil penuh rasa ingin tahu dari Najm si Rubah
    playFormantGlide(520, 650, 560, 0.23, 1100, 0.019, 'sine');
  } else if (characterId === 'wiseOwl') {
    // Suara burung hantu pelan ("Hoo-hoo")
    playFormantGlide(335, 318, 305, 0.24, 520, 0.017, 'sine');
    window.setTimeout(() => {
      if (!audioCtx || audioCtx.state !== 'running' || isSpeechPlaying()) return;
      const t2 = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, t2);
      osc.frequency.linearRampToValueAtTime(282, t2 + 0.32);
      g.gain.setValueAtTime(0.0001, t2);
      g.gain.exponentialRampToValueAtTime(0.015, t2 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.32);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t2);
      osc.stop(t2 + 0.35);
    }, 280);
  } else {
    // Kucing bersayap / Bunglon kristal: dengung lembut singkat
    playFormantGlide(470, 560, 495, 0.26, 920, 0.016, 'sine');
  }
}

export interface SpeakArabicOptions {
  rate?: number;
  pitch?: number;
  speakerId?: CharacterId;
  lang?: 'ar' | 'id';
  onStart?: () => void;
  onEnd?: () => void;
  onUnavailable?: () => void;
  onBlocked?: (message: string) => void;
}

const BLOCKED_AUDIO_NOTICE =
  'Browser memblokir pemutaran audio otomatis. Klik tombol speaker sekali lagi atau izinkan suara pada situs ini.';

function buildGeminiTtsUrl(
  text: string,
  lang: 'ar' | 'id',
  speakerId?: CharacterId
): string {
  const speaker = speakerId || 'aisyah';
  return `/api/tts?text=${encodeURIComponent(text)}&lang=${lang}&speaker=${encodeURIComponent(speaker)}`;
}

function buildGoogleTranslateTtsUrl(text: string, lang: 'ar' | 'id'): string {
  const tl = lang === 'id' ? 'id' : 'ar';
  return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${encodeURIComponent(text)}`;
}

function cleanupCurrentAudioElement(): void {
  if (!currentAudio) return;
  try {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.onplaying = null;
    currentAudio.pause();
    currentAudio.removeAttribute('src');
    currentAudio.load();
  } catch {
    // Abaikan error pembersihan audio
  }
  currentAudio = null;
}

function speakViaWebSpeechFallback(
  text: string,
  lang: 'ar' | 'id',
  token: number,
  opts?: SpeakArabicOptions
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts?.onUnavailable?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const profile = opts?.speakerId
      ? CHARACTER_VOICE_PROFILES[opts.speakerId]
      : undefined;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'id' ? 'id-ID' : 'ar-SA';
    utterance.rate =
      opts?.rate ??
      (lang === 'id' ? profile?.narrationRate ?? 0.96 : profile?.arabicRate ?? 0.85);
    utterance.pitch = opts?.pitch ?? profile?.pitch ?? 1.0;

    const voices = synth.getVoices();
    const matchedVoice = pickExpressiveVoice(voices, lang, opts?.speakerId);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    let ended = false;
    const endOnce = () => {
      if (ended || token !== playbackToken) return;
      ended = true;
      opts?.onEnd?.();
    };

    utterance.onstart = () => {
      if (token === playbackToken) {
        opts?.onStart?.();
      }
    };
    utterance.onend = endOnce;
    utterance.onerror = (ev) => {
      if (token !== playbackToken) return;
      if (ev.error === 'not-allowed') {
        opts?.onBlocked?.(BLOCKED_AUDIO_NOTICE);
      } else if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
        opts?.onUnavailable?.();
      }
      endOnce();
    };

    if (token === playbackToken) {
      opts?.onStart?.();
    }
    synth.speak(utterance);

    window.setTimeout(() => {
      if (token === playbackToken && !synth.speaking && !synth.paused) {
        endOnce();
      }
    }, 6500);

    return true;
  } catch {
    if (token === playbackToken) {
      opts?.onUnavailable?.();
    }
    return false;
  }
}

function playOnlineAudioCascade(
  text: string,
  lang: 'ar' | 'id',
  token: number,
  opts?: SpeakArabicOptions
): boolean {
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  if (!isOnline || typeof Audio === 'undefined') {
    return speakViaWebSpeechFallback(text, lang, token, opts);
  }

  const candidateUrls: string[] = [];
  if (serverTtsAvailable !== false) {
    candidateUrls.push(buildGeminiTtsUrl(text, lang, opts?.speakerId));
  }
  if (text.length <= 600) {
    candidateUrls.push(
      `/api/tts-fallback?text=${encodeURIComponent(text)}&lang=${lang}`
    );
  }
  if (text.length <= 200) {
    candidateUrls.push(buildGoogleTranslateTtsUrl(text, lang));
  }

  if (candidateUrls.length === 0) {
    return speakViaWebSpeechFallback(text, lang, token, opts);
  }

  const profile = opts?.speakerId
    ? CHARACTER_VOICE_PROFILES[opts.speakerId]
    : undefined;
  const playbackRate = Math.min(
    1.35,
    Math.max(0.75, opts?.rate ?? (lang === 'ar' ? profile?.arabicRate ?? 0.92 : 1))
  );

  const tryUrlAtIndex = (index: number) => {
    if (token !== playbackToken) return;

    if (index >= candidateUrls.length) {
      speakViaWebSpeechFallback(text, lang, token, opts);
      return;
    }

    const url = candidateUrls[index];
    cleanupCurrentAudioElement();

    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = playbackRate;
    currentAudio = audio;

    let handledFailure = false;
    const handleFailure = (isBlockedError: boolean) => {
      if (handledFailure || token !== playbackToken) return;
      handledFailure = true;
      cleanupCurrentAudioElement();

      if (isBlockedError) {
        opts?.onBlocked?.(BLOCKED_AUDIO_NOTICE);
        opts?.onEnd?.();
        return;
      }

      tryUrlAtIndex(index + 1);
    };

    audio.onplaying = () => {
      if (token === playbackToken) {
        opts?.onStart?.();
      }
    };

    audio.onended = () => {
      if (token !== playbackToken) return;
      cleanupCurrentAudioElement();
      opts?.onEnd?.();
    };

    audio.onerror = () => {
      handleFailure(false);
    };

    if (token === playbackToken) {
      opts?.onStart?.();
    }

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          const errName =
            typeof err === 'object' && err !== null && 'name' in err
              ? String((err as { name?: unknown }).name)
              : '';
          if (errName === 'NotAllowedError') {
            handleFailure(true);
          } else {
            handleFailure(false);
          }
        });
      }
    } catch (err) {
      const errName =
        typeof err === 'object' && err !== null && 'name' in err
          ? String((err as { name?: unknown }).name)
          : '';
      handleFailure(errName === 'NotAllowedError');
    }
  };

  tryUrlAtIndex(0);
  return true;
}

export function speakArabic(text: string, opts?: SpeakArabicOptions): boolean {
  const cleanText = text.trim();
  if (!cleanText) {
    opts?.onEnd?.();
    return false;
  }

  stopSpeech();
  const token = playbackToken;
  const lang = opts?.lang ?? 'ar';
  return playOnlineAudioCascade(cleanText, lang, token, opts);
}

export function pauseSpeech(): void {
  sequencePaused = true;
  if (currentAudio && !currentAudio.paused) {
    try {
      currentAudio.pause();
    } catch {
      // Abaikan error jeda audio
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.pause();
    } catch {
      // Abaikan error jeda speechSynthesis
    }
  }
}

export function resumeSpeech(): void {
  sequencePaused = false;
  if (currentAudio && currentAudio.paused) {
    try {
      void currentAudio.play();
    } catch {
      // Abaikan error lanjutkan audio
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
    } catch {
      // Abaikan error lanjutkan speechSynthesis
    }
  }
}

export function stopSpeech(): void {
  playbackToken += 1;
  sequencePaused = false;
  cleanupCurrentAudioElement();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan error pembatalan
    }
  }
}

export interface NarrationSequenceOptions {
  speakerId?: CharacterId;
  rateMultiplier?: number;
  onStart?: () => void;
  onPhaseChange?: (phase: 'narration' | 'arabic') => void;
  onEnd?: () => void;
  onUnavailable?: () => void;
  onBlocked?: (message: string) => void;
}

/**
 * Memutar narasi cerita bahasa Indonesia diikuti dialog/ungkapan Arab
 * menggunakan pemutar audio online (Gemini TTS / TTS Arab online)
 * dengan pembatalan speechSynthesis sebelumnya serta fallback offline ke Web Speech API.
 */
export function speakNarrationSequence(
  indonesianNarration: string,
  arabicDialogue: string,
  opts?: NarrationSequenceOptions
): boolean {
  stopSpeech();
  const token = playbackToken;
  const profile = opts?.speakerId
    ? CHARACTER_VOICE_PROFILES[opts.speakerId]
    : undefined;
  const rateScale = opts?.rateMultiplier ?? 1;

  const narrationRate = Math.min(
    1.35,
    Math.max(0.75, (profile?.narrationRate ?? 0.98) * rateScale)
  );
  const arabicRate = Math.min(
    1.35,
    Math.max(0.75, (profile?.arabicRate ?? 0.9) * rateScale)
  );

  let arabicStarted = false;

  const playArabicPhase = () => {
    if (token !== playbackToken || arabicStarted) return;
    arabicStarted = true;
    opts?.onPhaseChange?.('arabic');

    playOnlineAudioCascade(arabicDialogue.trim(), 'ar', token, {
      speakerId: opts?.speakerId,
      rate: arabicRate,
      onStart: () => {
        if (token === playbackToken) {
          opts?.onStart?.();
        }
      },
      onEnd: () => {
        if (token === playbackToken) {
          opts?.onEnd?.();
        }
      },
      onBlocked: (msg) => {
        if (token === playbackToken) {
          opts?.onBlocked?.(msg);
        }
      },
      onUnavailable: () => {
        if (token === playbackToken) {
          opts?.onUnavailable?.();
        }
      },
    });
  };

  opts?.onStart?.();
  opts?.onPhaseChange?.('narration');

  return playOnlineAudioCascade(indonesianNarration.trim(), 'id', token, {
    speakerId: opts?.speakerId,
    rate: narrationRate,
    onStart: () => {
      if (token === playbackToken) {
        opts?.onStart?.();
      }
    },
    onEnd: () => {
      if (token !== playbackToken) return;
      if (sequencePaused) return;
      window.setTimeout(playArabicPhase, 220);
    },
    onBlocked: (msg) => {
      if (token === playbackToken) {
        opts?.onBlocked?.(msg);
        opts?.onEnd?.();
      }
    },
    onUnavailable: () => {
      if (token === playbackToken) {
        playArabicPhase();
      }
    },
  });
}

export function speakCharacterDialogue(
  speakerId: CharacterId,
  indonesianDialogue: string,
  arabicLine: string,
  opts?: Omit<NarrationSequenceOptions, 'speakerId'>
): boolean {
  return speakNarrationSequence(indonesianDialogue, arabicLine, {
    ...opts,
    speakerId,
  });
}
