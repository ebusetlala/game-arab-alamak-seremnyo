import { GameScreen } from '../types/game';

export type SoundscapeId =
  | 'starlight_menu'
  | 'palace_night'
  | 'library_echoes'
  | 'night_forest';

export interface SoundscapeMeta {
  id: SoundscapeId;
  title: string;
  subtitle: string;
}

export const SOUNDSCAPE_META: Record<SoundscapeId, SoundscapeMeta> = {
  starlight_menu: {
    id: 'starlight_menu',
    title: 'Langit Malam Berbintang',
    subtitle: 'Alunan lembut angin malam di halaman awal & peta dunia',
  },
  palace_night: {
    id: 'palace_night',
    title: 'Bisikan Malam Istana',
    subtitle: 'Angin malam istana & petikan nada Hijaz lembut (Dunia 1)',
  },
  library_echoes: {
    id: 'library_echoes',
    title: 'Gema Perpustakaan Rune',
    subtitle: 'Gema aula batu kuno & bisikan lembaran perkamen (Dunia 2)',
  },
  night_forest: {
    id: 'night_forest',
    title: 'Bisikan Hutan Malam',
    subtitle: 'Desir dedaunan malam & kilau kunang-kunang (Dunia 3)',
  },
};

export function getSoundscapeForState(screen: GameScreen, levelId: number): SoundscapeId {
  if (screen === 'PLAYING') {
    if (levelId === 1) return 'palace_night';
    if (levelId === 2) return 'library_echoes';
    if (levelId === 3) return 'night_forest';
  }
  return 'starlight_menu';
}

interface ActiveTrackGraph {
  id: SoundscapeId;
  masterGain: GainNode;
  stopNodes: Array<{ stop: (when?: number) => void }>;
  allNodes: AudioNode[];
  intervalIds: number[];
}

class AmbientSoundscapeManager {
  private ctx: AudioContext | null = null;
  private activeTrack: ActiveTrackGraph | null = null;
  private desiredTrack: SoundscapeId | null = null;
  private desiredEnabled = false;
  private unlockListenerAttached = false;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!this.ctx) {
      this.ctx = new Ctx();
    }
    return this.ctx;
  }

  private attachUnlockListener(): void {
    if (this.unlockListenerAttached || typeof window === 'undefined') return;
    this.unlockListenerAttached = true;

    const handleFirstGesture = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            if (this.desiredEnabled && this.desiredTrack && !this.activeTrack) {
              this.startTrack(this.desiredTrack);
            }
          })
          .catch(() => {});
      } else if (this.desiredEnabled && this.desiredTrack && !this.activeTrack) {
        this.startTrack(this.desiredTrack);
      }

      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', handleFirstGesture);
        window.removeEventListener('keydown', handleFirstGesture);
        this.unlockListenerAttached = false;
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }

    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise using Paul Kellet's refined filter for warm organic wind/whispers
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    this.noiseBuffer = buffer;
    return buffer;
  }

  public sync(trackId: SoundscapeId, enabled: boolean): void {
    this.desiredTrack = trackId;
    this.desiredEnabled = enabled;

    if (!enabled) {
      this.stopCurrentTrack();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      this.attachUnlockListener();
    }

    if (this.activeTrack && this.activeTrack.id === trackId) {
      return;
    }

    if (ctx.state === 'running') {
      this.startTrack(trackId);
    } else {
      // Tetap bangun dan siapkan listener begitu user menyentuh layar
      this.attachUnlockListener();
    }
  }

  public unlockAndSync(trackId: SoundscapeId, enabled: boolean): void {
    this.desiredTrack = trackId;
    this.desiredEnabled = enabled;

    if (!enabled) {
      this.stopCurrentTrack();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const launch = () => {
      if (this.desiredEnabled && this.desiredTrack) {
        if (!this.activeTrack || this.activeTrack.id !== this.desiredTrack) {
          this.startTrack(this.desiredTrack);
        }
      }
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(launch).catch(() => {});
    } else {
      launch();
    }
  }

  public stop(): void {
    this.desiredEnabled = false;
    this.stopCurrentTrack();
  }

  private stopCurrentTrack(): void {
    const track = this.activeTrack;
    if (!track) return;
    this.activeTrack = null;

    track.intervalIds.forEach((id) => window.clearInterval(id));

    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    try {
      track.masterGain.gain.cancelScheduledValues(now);
      track.masterGain.gain.setValueAtTime(Math.max(0.0001, track.masterGain.gain.value), now);
      track.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    } catch {
      // Abaikan jika AudioNode sudah berhenti
    }

    window.setTimeout(() => {
      track.stopNodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // Node mungkin sudah dihentikan
        }
      });
      track.allNodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // Abaikan error disconnect
        }
      });
    }, 620);
  }

  private startTrack(trackId: SoundscapeId): void {
    const ctx = this.ctx;
    if (!ctx) return;

    this.stopCurrentTrack();

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.11, now + 1.4);
    masterGain.connect(ctx.destination);

    const stopNodes: Array<{ stop: (when?: number) => void }> = [];
    const allNodes: AudioNode[] = [masterGain];
    const intervalIds: number[] = [];

    // Helper menambahkan pad drone halus
    const addPadTone = (
      freq: number,
      wave: OscillatorType,
      level: number,
      detuneCents = 0,
      target: AudioNode = masterGain
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detuneCents, now);
      gain.gain.setValueAtTime(level, now);
      osc.connect(gain);
      gain.connect(target);
      osc.start(now);
      stopNodes.push(osc);
      allNodes.push(osc, gain);
      return { osc, gain };
    };

    // Helper menambahkan desir angin/bisikan bernapas lewat bandpass LFO
    const addWhisperBreeze = (
      centerFreq: number,
      q: number,
      level: number,
      lfoRateHz: number,
      lfoDepthHz: number,
      target: AudioNode = masterGain
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.getPinkNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerFreq, now);
      filter.Q.setValueAtTime(q, now);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(lfoRateHz, now);
      lfoGain.gain.setValueAtTime(lfoDepthHz, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(level, now);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(target);

      src.start(now);
      lfo.start(now);
      stopNodes.push(src, lfo);
      allNodes.push(src, filter, lfo, lfoGain, gain);
    };

    // Helper nada melodi lembut berkala (tidak membebani memori)
    const scheduleAmbientPluck = (
      freq: number,
      duration: number,
      wave: OscillatorType,
      peakGain: number,
      target: AudioNode
    ) => {
      if (ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peakGain, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    };

    if (trackId === 'palace_night') {
      // DUNIA 1: Istana Malam & Karpet Terbang — Angin atap istana + pad skala Hijaz lembut
      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.setValueAtTime(680, now);
      warmFilter.connect(masterGain);
      allNodes.push(warmFilter);

      addPadTone(146.83, 'sine', 0.24, -4, warmFilter); // D3
      addPadTone(220.0, 'triangle', 0.11, 5, warmFilter); // A3
      addPadTone(293.66, 'sine', 0.12, -3, warmFilter); // D4
      addWhisperBreeze(420, 1.4, 0.34, 0.09, 140, masterGain);

      // Skala Hijaz D: D4, Eb4, F#4, G4, A4, Bb4, D5
      const hijazNotes = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 587.33];
      let step = 0;
      const id = window.setInterval(() => {
        if (!this.activeTrack || this.activeTrack.id !== 'palace_night') return;
        const note = hijazNotes[(step * 2 + Math.floor(Math.random() * 2)) % hijazNotes.length];
        scheduleAmbientPluck(note, 2.3, 'sine', 0.12, masterGain);
        step += 1;
      }, 2800);
      intervalIds.push(id);
    } else if (trackId === 'library_echoes') {
      // DUNIA 2: Perpustakaan Rune Kuno — Gema aula batu (delay feedback) + bisikan perkamen
      const delay = ctx.createDelay(1.2);
      delay.delayTime.setValueAtTime(0.46, now);
      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.44, now);
      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.setValueAtTime(1400, now);

      delay.connect(feedback);
      feedback.connect(echoFilter);
      echoFilter.connect(delay);
      echoFilter.connect(masterGain);
      allNodes.push(delay, feedback, echoFilter);

      // Pad aula batu misterius (C3 - G3 - D4)
      addPadTone(130.81, 'sine', 0.2, 0, masterGain);
      addPadTone(196.0, 'sine', 0.13, 6, masterGain);
      addPadTone(293.66, 'sine', 0.08, -5, delay);
      // Desir halaman perkamen & udara aula
      addWhisperBreeze(760, 2.2, 0.2, 0.07, 190, delay);

      // Denting gema lonceng rune perpustakaan
      const runeNotes = [392.0, 493.88, 523.25, 587.33, 783.99];
      let step = 0;
      const id = window.setInterval(() => {
        if (!this.activeTrack || this.activeTrack.id !== 'library_echoes') return;
        const note = runeNotes[step % runeNotes.length];
        scheduleAmbientPluck(note, 1.9, 'triangle', 0.09, delay);
        step += 1;
      }, 3300);
      intervalIds.push(id);
    } else if (trackId === 'night_forest') {
      // DUNIA 3: Hutan Kupu-Kupu Bercahaya — Night Forest Whispers & kilau serangga malam
      const forestFilter = ctx.createBiquadFilter();
      forestFilter.type = 'lowpass';
      forestFilter.frequency.setValueAtTime(920, now);
      forestFilter.connect(masterGain);
      allNodes.push(forestFilter);

      // Harmoni hutan malam (Fmaj9 lembut)
      addPadTone(174.61, 'sine', 0.2, -3, forestFilter); // F3
      addPadTone(261.63, 'sine', 0.12, 4, forestFilter); // C4
      addPadTone(329.63, 'sine', 0.08, -2, forestFilter); // E4

      // Bisikan angin di dedaunan hutan malam (dual-layer LFO)
      addWhisperBreeze(540, 1.1, 0.42, 0.11, 210, masterGain);
      addWhisperBreeze(1150, 2.4, 0.14, 0.16, 260, masterGain);

      // Kilau kupu-kupu & jangkrik lembut malam hari
      const forestChimes = [659.25, 783.99, 880.0, 1046.5, 1174.66];
      const id = window.setInterval(() => {
        if (!this.activeTrack || this.activeTrack.id !== 'night_forest') return;
        const n1 = forestChimes[Math.floor(Math.random() * forestChimes.length)];
        scheduleAmbientPluck(n1, 1.6, 'sine', 0.085, masterGain);
        if (Math.random() > 0.45) {
          window.setTimeout(() => {
            if (!this.activeTrack || this.activeTrack.id !== 'night_forest') return;
            scheduleAmbientPluck(n1 * 1.25, 1.2, 'sine', 0.055, masterGain);
          }, 260);
        }
      }, 2400);
      intervalIds.push(id);
    } else {
      // starlight_menu: Langit Malam Berbintang (halaman pembuka & peta level)
      addPadTone(146.83, 'sine', 0.16, 0, masterGain);
      addPadTone(220.0, 'sine', 0.1, 4, masterGain);
      addWhisperBreeze(460, 1.5, 0.22, 0.08, 120, masterGain);

      const starNotes = [440.0, 523.25, 587.33, 659.25];
      let step = 0;
      const id = window.setInterval(() => {
        if (!this.activeTrack || this.activeTrack.id !== 'starlight_menu') return;
        const note = starNotes[step % starNotes.length];
        scheduleAmbientPluck(note, 2.4, 'sine', 0.075, masterGain);
        step += 1;
      }, 3800);
      intervalIds.push(id);
    }

    this.activeTrack = {
      id: trackId,
      masterGain,
      stopNodes,
      allNodes,
      intervalIds,
    };
  }
}

export const soundscapeManager = new AmbientSoundscapeManager();
