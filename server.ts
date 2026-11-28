import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const SPEAKER_VOICE_MAP: Record<string, 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'> = {
  aisyah: 'Kore',
  kareem: 'Fenrir',
  shameem: 'Charon',
  fox: 'Puck',
  wiseOwl: 'Charon',
  wingedCat: 'Zephyr',
  crystalChameleon: 'Zephyr',
};

// Cache audio di memori agar pengulangan tombol Lafalkan/Dengarkan instan tanpa memakai kuota ulang
const ttsAudioCache = new Map<string, { contentType: string; buffer: Buffer }>();
const inFlightTtsRequests = new Map<string, Promise<{ contentType: string; buffer: Buffer } | null>>();
const MAX_CACHE_ENTRIES = 300;

// Penjaga kuota Free Tier Gemini TTS (batas 3 RPM): hindari 429 RESOURCE_EXHAUSTED dengan cooldown & fallback otomatis
const GEMINI_WINDOW_MS = 65_000;
const GEMINI_MAX_RPM = 2;
const geminiRequestTimestamps: number[] = [];
let geminiCooldownUntil = 0;

function setCachedAudio(key: string, contentType: string, buffer: Buffer): void {
  if (ttsAudioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) {
      ttsAudioCache.delete(oldestKey);
    }
  }
  ttsAudioCache.set(key, { contentType, buffer });
}

function canCallGeminiTtsNow(): boolean {
  if (!ai) return false;
  const now = Date.now();
  if (now < geminiCooldownUntil) return false;

  while (
    geminiRequestTimestamps.length > 0 &&
    now - geminiRequestTimestamps[0] >= GEMINI_WINDOW_MS
  ) {
    geminiRequestTimestamps.shift();
  }

  return geminiRequestTimestamps.length < GEMINI_MAX_RPM;
}

function markGeminiCooldownFromError(error: unknown): void {
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message?: unknown }).message)
      : String(error);

  const isRateLimit =
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.toLowerCase().includes('quota');

  const retryMatch = message.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  const retrySec = retryMatch ? Math.ceil(Number(retryMatch[1])) : isRateLimit ? 60 : 20;
  geminiCooldownUntil = Date.now() + Math.max(15, retrySec + 3) * 1000;
}

function splitTextIntoTtsChunks(text: string, maxLen = 180): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  let remaining = clean;
  while (remaining.length > maxLen) {
    let sliceIdx = remaining.lastIndexOf(' ', maxLen);
    if (sliceIdx < Math.floor(maxLen * 0.4)) {
      sliceIdx = maxLen;
    }
    chunks.push(remaining.slice(0, sliceIdx).trim());
    remaining = remaining.slice(sliceIdx).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function fetchGoogleTranslateTtsBuffer(
  rawText: string,
  lang: 'ar' | 'id'
): Promise<{ contentType: string; buffer: Buffer } | null> {
  const fallbackKey = `fallback:${lang}:${rawText}`;
  const cached = ttsAudioCache.get(fallbackKey);
  if (cached) return cached;

  const existing = inFlightTtsRequests.get(fallbackKey);
  if (existing) return existing;

  const task = (async () => {
    try {
      const chunks = splitTextIntoTtsChunks(rawText, 180);
      if (chunks.length === 0) return null;

      const buffers: Buffer[] = [];
      let contentType = 'audio/mpeg';

      for (const chunk of chunks) {
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
        const upstream = await fetch(ttsUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
            Referer: 'https://translate.google.com/',
          },
        });
        if (!upstream.ok) {
          return null;
        }
        const ct = upstream.headers.get('content-type');
        if (ct) contentType = ct;
        const arrayBuf = await upstream.arrayBuffer();
        buffers.push(Buffer.from(arrayBuf));
      }

      const merged = Buffer.concat(buffers);
      if (merged.length === 0) return null;

      const entry = { contentType, buffer: merged };
      setCachedAudio(fallbackKey, entry.contentType, entry.buffer);
      return entry;
    } catch {
      return null;
    } finally {
      inFlightTtsRequests.delete(fallbackKey);
    }
  })();

  inFlightTtsRequests.set(fallbackKey, task);
  return task;
}

async function fetchGeminiTtsBuffer(
  rawText: string,
  lang: 'ar' | 'id',
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'
): Promise<{ contentType: string; buffer: Buffer } | null> {
  const cacheKey = `gemini:${lang}:${voiceName}:${rawText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) return cached;

  if (!canCallGeminiTtsNow() || !ai) {
    return null;
  }

  const existing = inFlightTtsRequests.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    try {
      geminiRequestTimestamps.push(Date.now());

      const style =
        lang === 'id'
          ? 'Warm, clear, expressive Indonesian adventure storyteller for young learners'
          : 'Clear, accurate, gentle Modern Standard Arabic pronunciation with crisp harakat articulation for students';

      const promptText =
        lang === 'id'
          ? rawText
          : `Read this Arabic phrase clearly with full harakat pronunciation: ${rawText}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: promptText,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        return null;
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      const entry = { contentType: 'audio/wav', buffer: wavBuffer };
      setCachedAudio(cacheKey, entry.contentType, entry.buffer);
      return entry;
    } catch (error) {
      markGeminiCooldownFromError(error);
      return null;
    } finally {
      inFlightTtsRequests.delete(cacheKey);
    }
  })();

  inFlightTtsRequests.set(cacheKey, task);
  return task;
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiTtsConfigured: Boolean(ai) });
  });

  app.get('/api/tts', async (req, res) => {
    const rawText = typeof req.query.text === 'string' ? req.query.text.trim() : '';
    const lang = req.query.lang === 'id' ? 'id' : 'ar';
    const speaker = typeof req.query.speaker === 'string' ? req.query.speaker : 'aisyah';

    if (!rawText) {
      res.status(400).json({ error: 'Parameter "text" wajib diisi.' });
      return;
    }

    if (rawText.length > 600) {
      res.status(400).json({ error: 'Teks terlalu panjang (maksimal 600 karakter).' });
      return;
    }

    const voiceName = SPEAKER_VOICE_MAP[speaker] || 'Kore';

    // Prioritaskan Gemini TTS bila kuota RPM masih tersedia, lalu fallback mulus ke TTS daring tanpa error 429/502
    const geminiResult = await fetchGeminiTtsBuffer(rawText, lang, voiceName);
    if (geminiResult) {
      res.setHeader('Content-Type', geminiResult.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(geminiResult.buffer);
      return;
    }

    const fallbackResult = await fetchGoogleTranslateTtsBuffer(rawText, lang);
    if (fallbackResult) {
      res.setHeader('Content-Type', fallbackResult.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(fallbackResult.buffer);
      return;
    }

    res.status(503).json({
      error: 'Layanan audio daring sedang sibuk. Gunakan mode cadangan browser.',
    });
  });

  app.get('/api/tts-fallback', async (req, res) => {
    const rawText = typeof req.query.text === 'string' ? req.query.text.trim() : '';
    const lang = req.query.lang === 'id' ? 'id' : 'ar';

    if (!rawText) {
      res.status(400).json({ error: 'Parameter "text" wajib diisi.' });
      return;
    }

    const fallbackResult = await fetchGoogleTranslateTtsBuffer(rawText.slice(0, 600), lang);
    if (!fallbackResult) {
      res.status(502).json({ error: 'Gagal memuat audio TTS cadangan.' });
      return;
    }

    res.setHeader('Content-Type', fallbackResult.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(fallbackResult.buffer);
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Rahasia Malam berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
