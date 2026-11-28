import { CharacterExpression, CharacterId } from '../types/game';

/**
 * ============================================================================
 * PUSAT KONFIGURASI ASET GAMBAR (GAME ASSETS REGISTRY)
 * ============================================================================
 *
 * CARA MUDAH MENGGANTI GAMBAR ASET SECARA LANGSUNG DI KODE:
 * 1. Letakkan file gambar baru Anda (PNG/JPG/WebP) ke folder:
 *      /public/assets/game/
 * 2. Ganti path di `DEFAULT_GAME_ASSETS` di bawah ini sesuai nama file Anda.
 *    Contoh: aisyah: '/assets/game/aisyah-baru.png'
 *
 * ATAU, Anda juga bisa mengganti gambar & varian ekspresi langsung melalui
 * tombol "Atur Gambar" di bilah atas aplikasi tanpa menyentuh kode!
 * Gambar yang diunggah lewat UI akan tersimpan di browser (localStorage).
 * ============================================================================
 */

export type AssetKey =
  | 'teamIntro'
  | 'aisyah'
  | 'aisyahHappy'
  | 'aisyahThinking'
  | 'kareem'
  | 'kareemHappy'
  | 'kareemThinking'
  | 'shameem'
  | 'shameemHappy'
  | 'shameemThinking'
  | 'fox'
  | 'foxHappy'
  | 'foxThinking'
  | 'wiseOwl'
  | 'wiseOwlHappy'
  | 'wingedCat'
  | 'wingedCatHappy'
  | 'crystalChameleon'
  | 'level1Bg'
  | 'level2Bg'
  | 'level3Bg';

export interface AssetDescriptor {
  key: AssetKey;
  label: string;
  category:
    | 'Karakter'
    | 'Ekspresi Karakter'
    | 'Hewan Pendamping'
    | 'Latar Dunia';
  recommendedRatio: string;
  defaultPath: string;
  notes: string;
  characterGroup?: string;
  expressionVariant?: 'happy' | 'thinking';
}

export const DEFAULT_GAME_ASSETS: Record<AssetKey, string> = {
  // Ilustrasi seluruh tim petualang di Layar Awal
  teamIntro: '/assets/aistudio/game/team-library.jpg',

  // Potret karakter utama (Normal + Ekspresi Senang + Ekspresi Berpikir/Kaget)
  aisyah: '/assets/aistudio/game/aisyah.png',
  aisyahHappy: '/assets/aistudio/game/aisyah-happy.png',
  aisyahThinking: '/assets/aistudio/game/aisyah-thinking.png',

  kareem: '/assets/aistudio/game/kareem.png',
  kareemHappy: '/assets/aistudio/game/kareem-happy.png',
  kareemThinking: '/assets/aistudio/game/kareem-thinking.png',

  shameem: '/assets/aistudio/game/shameem.png',
  shameemHappy: '/assets/aistudio/game/shameem-happy.png',
  shameemThinking: '/assets/aistudio/game/shameem-thinking.png',

  fox: '/assets/aistudio/game/fox-mascot.png',
  foxHappy: '/assets/aistudio/game/fox-happy.png',
  foxThinking: '/assets/aistudio/game/fox-thinking.png',

  // Hewan fiksi pendamping tambahan (Normal + Varian Senang)
  wiseOwl: '/assets/aistudio/game/wise-owl.png',
  wiseOwlHappy: '/assets/aistudio/game/wise-owl-happy.png',

  wingedCat: '/assets/aistudio/game/winged-cat.png',
  wingedCatHappy: '/assets/aistudio/game/winged-cat-happy.png',

  crystalChameleon: '/assets/aistudio/game/crystal-chameleon.png',

  // Latar 3 Dunia Petualangan (disarankan rasio lanskap 16:9 atau 4:3)
  level1Bg: '/assets/aistudio/game/level1-palace.png',
  level2Bg: '/assets/aistudio/game/level1-main-bg.png',
  level3Bg: '/assets/aistudio/game/level3-forest.png',
};

export const ASSET_DESCRIPTORS: AssetDescriptor[] = [
  {
    key: 'teamIntro',
    label: 'Ilustrasi Tim Pembuka',
    category: 'Latar Dunia',
    recommendedRatio: '16:9 Lanskap',
    defaultPath: DEFAULT_GAME_ASSETS.teamIntro,
    notes: 'Ditampilkan pada Layar Awal sebagai ilustrasi utama tim petualang.',
  },
  {
    key: 'aisyah',
    label: 'Aisyah (Pembawa Bola Kristal)',
    category: 'Karakter',
    recommendedRatio: 'Potret / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.aisyah,
    notes: 'Ekspresi Normal saat berdialog dan memberikan petunjuk Bola Kristal Ungu.',
  },
  {
    key: 'kareem',
    label: 'Kareem (Pembaca Gulungan)',
    category: 'Karakter',
    recommendedRatio: 'Potret / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.kareem,
    notes: 'Ekspresi Normal pada misi menyusun potongan kata Arab di gulungan perkamen.',
  },
  {
    key: 'shameem',
    label: 'Shameem (Pemegang Lentera)',
    category: 'Karakter',
    recommendedRatio: 'Potret / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.shameem,
    notes: 'Ekspresi Normal bersama animasi cahaya lentera berayun seperti bandul.',
  },
  {
    key: 'fox',
    label: 'Najm si Rubah Magis',
    category: 'Karakter',
    recommendedRatio: 'Persegi / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.fox,
    notes: 'Maskot berkalung bintang di sudut layar dengan animasi squash-and-stretch.',
  },
  // Varian Ekspresi (Senang & Berpikir/Kaget)
  {
    key: 'foxHappy',
    label: 'Rubah Najm — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Najm si Rubah Magis',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.foxHappy,
    notes: 'Muncul saat jawaban benar dan Najm melompat tinggi gembira.',
  },
  {
    key: 'foxThinking',
    label: 'Rubah Najm — Berpikir / Kaget',
    category: 'Ekspresi Karakter',
    characterGroup: 'Najm si Rubah Magis',
    expressionVariant: 'thinking',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.foxThinking,
    notes: 'Muncul saat jawaban kurang tepat sambil menggeleng bingung.',
  },
  {
    key: 'aisyahHappy',
    label: 'Aisyah — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Aisyah',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.aisyahHappy,
    notes: 'Muncul saat pemain berhasil menjawab misi Aisyah dengan benar.',
  },
  {
    key: 'aisyahThinking',
    label: 'Aisyah — Berpikir / Kaget',
    category: 'Ekspresi Karakter',
    characterGroup: 'Aisyah',
    expressionVariant: 'thinking',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.aisyahThinking,
    notes: 'Muncul saat pemain perlu mencoba lagi pada misi Aisyah.',
  },
  {
    key: 'kareemHappy',
    label: 'Kareem — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Kareem',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.kareemHappy,
    notes: 'Muncul saat gerbang gulungan perkamen berhasil dibuka.',
  },
  {
    key: 'kareemThinking',
    label: 'Kareem — Berpikir / Kaget',
    category: 'Ekspresi Karakter',
    characterGroup: 'Kareem',
    expressionVariant: 'thinking',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.kareemThinking,
    notes: 'Muncul saat susunan kata perkamen belum tepat.',
  },
  {
    key: 'shameemHappy',
    label: 'Shameem — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Shameem',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.shameemHappy,
    notes: 'Muncul saat kosakata sorotan lentera berhasil ditebak benar.',
  },
  {
    key: 'shameemThinking',
    label: 'Shameem — Berpikir / Kaget',
    category: 'Ekspresi Karakter',
    characterGroup: 'Shameem',
    expressionVariant: 'thinking',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.shameemThinking,
    notes: 'Muncul saat tebakan kosakata lentera belum tepat.',
  },
  {
    key: 'wiseOwlHappy',
    label: 'Burung Hantu — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Hewan Pendamping',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.wiseOwlHappy,
    notes: 'Burung Hantu bersorak bahagia saat pemain menjawab benar.',
  },
  {
    key: 'wingedCatHappy',
    label: 'Kucing Bersayap — Ekspresi Senang',
    category: 'Ekspresi Karakter',
    characterGroup: 'Hewan Pendamping',
    expressionVariant: 'happy',
    recommendedRatio: 'PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.wingedCatHappy,
    notes: 'Kucing bersayap tersenyum lebar saat jawaban benar.',
  },
  // Hewan Pendamping Normal
  {
    key: 'wiseOwl',
    label: 'Burung Hantu Cendekiawan',
    category: 'Hewan Pendamping',
    recommendedRatio: 'Persegi / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.wiseOwl,
    notes: 'Bertengger di atas bingkai perkamen, berkedip & mengangguk tiap beberapa detik.',
  },
  {
    key: 'wingedCat',
    label: 'Kucing Bersayap Kupu-Kupu',
    category: 'Hewan Pendamping',
    recommendedRatio: 'Lanskap / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.wingedCat,
    notes: 'Terbang membentuk lintasan angka delapan di sudut kanan atas layar.',
  },
  {
    key: 'crystalChameleon',
    label: 'Bunglon Kristal Magis',
    category: 'Hewan Pendamping',
    recommendedRatio: 'Persegi / PNG Transparan',
    defaultPath: DEFAULT_GAME_ASSETS.crystalChameleon,
    notes: 'Pendamping berkilau ungu di sudut kanan bawah yang bisa diajak bicara.',
  },
  // Latar Dunia
  {
    key: 'level1Bg',
    label: 'Level 1: Istana Malam & Karpet Terbang',
    category: 'Latar Dunia',
    recommendedRatio: '16:9 atau 4:3 Lanskap',
    defaultPath: DEFAULT_GAME_ASSETS.level1Bg,
    notes: 'Latar belakang panggung petualangan Dunia 1 dan kartu peta level.',
  },
  {
    key: 'level2Bg',
    label: 'Level 2: Perpustakaan Rune Kuno',
    category: 'Latar Dunia',
    recommendedRatio: '16:9 Lanskap',
    defaultPath: DEFAULT_GAME_ASSETS.level2Bg,
    notes: 'Latar belakang panggung petualangan Dunia 2 dan kartu peta level.',
  },
  {
    key: 'level3Bg',
    label: 'Level 3: Hutan Kupu-Kupu Bercahaya',
    category: 'Latar Dunia',
    recommendedRatio: '16:9 atau 4:3 Lanskap',
    defaultPath: DEFAULT_GAME_ASSETS.level3Bg,
    notes: 'Latar belakang panggung petualangan Dunia 3 dan kartu peta level.',
  },
];

const CUSTOM_ASSETS_STORAGE_KEY = 'rahasia_malam_custom_assets_v1';

export function loadCustomAssets(): Partial<Record<AssetKey, string>> {
  try {
    const raw = localStorage.getItem(CUSTOM_ASSETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const validOverrides: Partial<Record<AssetKey, string>> = {};
    (Object.keys(DEFAULT_GAME_ASSETS) as AssetKey[]).forEach((key) => {
      const value = parsed[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        validOverrides[key] = value;
      }
    });
    return validOverrides;
  } catch {
    return {};
  }
}

export function saveCustomAssets(overrides: Partial<Record<AssetKey, string>>): void {
  try {
    localStorage.setItem(CUSTOM_ASSETS_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Abaikan jika kuota penyimpanan penuh
  }
}

export function resolveAssetUrl(
  key: AssetKey,
  customOverrides: Partial<Record<AssetKey, string>>
): string {
  return customOverrides[key] || DEFAULT_GAME_ASSETS[key];
}

const EXPRESSION_KEY_MAP: Record<
  CharacterId,
  Partial<Record<CharacterExpression, AssetKey>>
> = {
  aisyah: {
    normal: 'aisyah',
    happy: 'aisyahHappy',
    thinking: 'aisyahThinking',
  },
  kareem: {
    normal: 'kareem',
    happy: 'kareemHappy',
    thinking: 'kareemThinking',
  },
  shameem: {
    normal: 'shameem',
    happy: 'shameemHappy',
    thinking: 'shameemThinking',
  },
  fox: {
    normal: 'fox',
    happy: 'foxHappy',
    thinking: 'foxThinking',
  },
  wiseOwl: {
    normal: 'wiseOwl',
    happy: 'wiseOwlHappy',
  },
  wingedCat: {
    normal: 'wingedCat',
    happy: 'wingedCatHappy',
  },
  crystalChameleon: {
    normal: 'crystalChameleon',
  },
};

export function resolveCharacterExpressionUrl(
  characterId: CharacterId,
  expression: CharacterExpression,
  customOverrides: Partial<Record<AssetKey, string>>
): { url: string; hasDedicatedExpression: boolean } {
  const mapping = EXPRESSION_KEY_MAP[characterId];
  const normalKey = (mapping.normal || 'aisyah') as AssetKey;
  const variantKey = mapping[expression];

  if (expression === 'normal' || !variantKey) {
    return {
      url: resolveAssetUrl(normalKey, customOverrides),
      hasDedicatedExpression: false,
    };
  }

  // Jika pengguna mengganti potret normal karakter dengan gambar kustom,
  // namun belum mengunggah varian ekspresi kustomnya, tampilkan gambar normal kustom
  // agar tidak tertimpa karakter bawaan — sekaligus tetap menampilkan ikon emosi otomatis!
  const userCustomizedBaseOnly =
    Boolean(customOverrides[normalKey]) && !customOverrides[variantKey];
  if (userCustomizedBaseOnly) {
    return {
      url: resolveAssetUrl(normalKey, customOverrides),
      hasDedicatedExpression: false,
    };
  }

  return {
    url: resolveAssetUrl(variantKey, customOverrides),
    hasDedicatedExpression: true,
  };
}
