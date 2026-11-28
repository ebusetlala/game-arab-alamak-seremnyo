import React, { useState } from 'react';
import {
  FolderCode,
  ImagePlus,
  Mic,
  Music,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ASSET_DESCRIPTORS,
  AssetKey,
  DEFAULT_GAME_ASSETS,
  resolveAssetUrl,
} from '../config/assets';
import { SoundscapeMeta } from '../utils/soundscape';

interface AssetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customAssets: Partial<Record<AssetKey, string>>;
  onUpdateAsset: (key: AssetKey, dataUrl: string) => void;
  onResetAsset: (key: AssetKey) => void;
  onResetAllAssets: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  ambientEnabled: boolean;
  onToggleAmbient: () => void;
  voiceoverEnabled: boolean;
  onToggleVoiceover: () => void;
  activeSoundscape: SoundscapeMeta;
  arabicFont: 'amiri' | 'naskh';
  onToggleArabicFont: () => void;
}

async function resizeImageToDataUrl(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
        resolve(isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const AssetManagerModal: React.FC<AssetManagerModalProps> = ({
  isOpen,
  onClose,
  customAssets,
  onUpdateAsset,
  onResetAsset,
  onResetAllAssets,
  soundEnabled,
  onToggleSound,
  ambientEnabled,
  onToggleAmbient,
  voiceoverEnabled,
  onToggleVoiceover,
  activeSoundscape,
  arabicFont,
  onToggleArabicFont,
}) => {
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (
    key: AssetKey,
    label: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onUpdateAsset(key, dataUrl);
      setUploadNotice(`Berhasil memasang "${file.name}" ke ${label}.`);
    } catch {
      setUploadNotice('Gagal memuat file gambar. Pastikan formatnya PNG, JPG, atau WebP.');
    } finally {
      event.target.value = '';
    }
  };

  const levelBgDescriptors = ASSET_DESCRIPTORS.filter(
    (d) => d.key === 'level1Bg' || d.key === 'level2Bg' || d.key === 'level3Bg'
  );
  const expressionDescriptors = ASSET_DESCRIPTORS.filter(
    (d) => d.category === 'Ekspresi Karakter'
  );
  const companionDescriptors = ASSET_DESCRIPTORS.filter(
    (d) => d.category === 'Hewan Pendamping'
  );
  const characterAndTeamDescriptors = ASSET_DESCRIPTORS.filter(
    (d) =>
      d.key !== 'level1Bg' &&
      d.key !== 'level2Bg' &&
      d.key !== 'level3Bg' &&
      d.category !== 'Hewan Pendamping' &&
      d.category !== 'Ekspresi Karakter'
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/85 p-4 backdrop-blur-md"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-400/30 bg-[#0D1433] text-slate-100 shadow-2xl">
        {/* Header Menu Pengaturan & Atur Gambar */}
        <div className="flex items-center justify-between gap-4 border-b border-amber-400/15 px-6 py-4">
          <div className="flex items-center gap-3">
            <Settings className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <div>
              <h2
                id="asset-manager-title"
                className="font-display text-xl font-bold text-white sm:text-2xl"
              >
                Atur Gambar &amp; Pengaturan
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                Unggah gambar latar level, varian ekspresi senang/kaget, karakter, maupun hewan
                pendamping langsung dari perangkat Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu pengaturan"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#151F4B] text-slate-200 hover:bg-[#1E2B64]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-6">
          {/* Preferensi Audio, Suasana Latar Dunia & Font Arab */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#11193D] px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-400/30 bg-[#090F29] px-3.5 py-2 text-xs font-semibold text-amber-100 hover:border-amber-300/60"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  )}
                  <span>Efek Suara: {soundEnabled ? 'Aktif' : 'Bisu'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleAmbient}
                  aria-pressed={ambientEnabled}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    ambientEnabled
                      ? 'border-purple-400/55 bg-purple-950/60 text-purple-100 hover:border-purple-300'
                      : 'border-white/15 bg-[#090F29] text-slate-300 hover:border-purple-400/40'
                  }`}
                >
                  <Music
                    className={`h-4 w-4 ${ambientEnabled ? 'text-purple-300' : 'text-slate-500'}`}
                    aria-hidden="true"
                  />
                  <span>Suasana Latar Dunia: {ambientEnabled ? 'Aktif' : 'Nonaktif'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleVoiceover}
                  aria-pressed={voiceoverEnabled}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    voiceoverEnabled
                      ? 'border-emerald-400/55 bg-emerald-950/55 text-emerald-100 hover:border-emerald-300'
                      : 'border-white/15 bg-[#090F29] text-slate-300 hover:border-emerald-400/40'
                  }`}
                >
                  <Mic
                    className={`h-4 w-4 ${voiceoverEnabled ? 'text-emerald-300' : 'text-slate-500'}`}
                    aria-hidden="true"
                  />
                  <span>Sulih Suara Karakter: {voiceoverEnabled ? 'Aktif' : 'Nonaktif'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleArabicFont}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-400/30 bg-[#090F29] px-3.5 py-2 text-xs font-semibold text-amber-100 hover:border-amber-300/60"
                >
                  <span>Font Arab: {arabicFont === 'amiri' ? 'Amiri' : 'Noto Naskh Arabic'}</span>
                </button>
              </div>

              {uploadNotice && (
                <p className="text-xs font-semibold text-emerald-300">{uploadNotice}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-slate-300">
              <span>
                <span className="font-semibold text-purple-200">Lagu Suasana Saat Ini:</span>{' '}
                {activeSoundscape.title} — {activeSoundscape.subtitle}
              </span>
              <span className="text-slate-400">
                Sulih Suara membedakan nada ekspresif Aisyah, Kareem, dan Shameem.
              </span>
            </div>
          </div>

          {/* BAGIAN UTAMA: UNGGAH LATAR LEVEL 1, 2, 3 */}
          <section aria-labelledby="upload-level-bg-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 id="upload-level-bg-heading" className="font-display text-lg font-bold text-amber-200">
                  Unggah Latar Level (Dunia 1 – 3)
                </h3>
                <p className="text-xs text-slate-300">
                  Pilih gambar baru dari perangkat Anda untuk mengganti latar Level 1, Level 2, atau
                  Level 3.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {levelBgDescriptors.map((desc, idx) => {
                const currentUrl = resolveAssetUrl(desc.key, customAssets);
                const isCustomized = Boolean(customAssets[desc.key]);
                const levelNumber = idx + 1;

                return (
                  <div
                    key={desc.key}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-amber-400/25 bg-[#121B42]"
                  >
                    <div>
                      <div className="relative h-36 w-full overflow-hidden bg-[#070B1E]">
                        <img
                          src={currentUrl}
                          alt={desc.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#121B42] via-transparent to-transparent"
                        />
                        <span className="absolute bottom-2 left-3 text-xs font-bold text-amber-200">
                          Level {levelNumber}
                        </span>
                      </div>

                      <div className="p-4">
                        <h4 className="text-sm font-bold text-white">{desc.label}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{desc.notes}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#140E05] transition-colors hover:bg-amber-300">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="whitespace-nowrap">Unggah Latar Level {levelNumber}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleFileChange(desc.key, desc.label, e)}
                          className="sr-only"
                        />
                      </label>

                      {isCustomized && (
                        <button
                          type="button"
                          onClick={() => {
                            onResetAsset(desc.key);
                            setUploadNotice(`Latar Level ${levelNumber} dikembalikan ke default.`);
                          }}
                          title="Kembalikan ke gambar bawaan"
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-300 hover:text-amber-300"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BAGIAN HEWAN FIKSI PENDAMPING */}
          <section aria-labelledby="companion-assets-heading">
            <div className="mb-3">
              <h3 id="companion-assets-heading" className="font-display text-lg font-bold text-purple-200">
                Hewan Fiksi Pendamping
              </h3>
              <p className="text-xs text-slate-300">
                Unggah gambar hewan fiksi baru Anda (Burung Hantu, Kucing Bersayap, atau Bunglon
                Kristal) untuk menghiasi layar permainan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {companionDescriptors.map((desc) => {
                const currentUrl = resolveAssetUrl(desc.key, customAssets);
                const isCustomized = Boolean(customAssets[desc.key]);

                return (
                  <div
                    key={desc.key}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-purple-400/25 bg-[#121942] p-4"
                  >
                    <div>
                      <div className="mb-3 flex h-28 w-full items-center justify-center overflow-hidden rounded-lg border border-purple-300/20 bg-[#070B1E] p-2">
                        <img
                          src={currentUrl}
                          alt={desc.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="text-[11px] font-semibold text-purple-300">
                        {desc.recommendedRatio}
                      </div>
                      <h4 className="mt-0.5 text-sm font-bold text-white">{desc.label}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{desc.notes}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-purple-500">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unggah Hewan</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleFileChange(desc.key, desc.label, e)}
                          className="sr-only"
                        />
                      </label>

                      {isCustomized && (
                        <button
                          type="button"
                          onClick={() => {
                            onResetAsset(desc.key);
                            setUploadNotice(`Aset "${desc.label}" dikembalikan ke default.`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BAGIAN VARIAN EKSPRESI (SENANG & BERPIKIR/KAGET) */}
          <section aria-labelledby="expression-assets-heading">
            <div className="mb-3">
              <h3 id="expression-assets-heading" className="font-display text-lg font-bold text-emerald-200">
                Varian Ekspresi (Senang &amp; Berpikir/Kaget)
              </h3>
              <p className="text-xs text-slate-300">
                Setiap karakter dan Rubah Najm otomatis berganti ekspresi saat jawaban benar atau
                kurang tepat. Anda dapat mengunggah varian gambar kustom Anda sendiri di slot ini.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {expressionDescriptors.map((desc) => {
                const currentUrl = resolveAssetUrl(desc.key, customAssets);
                const isCustomized = Boolean(customAssets[desc.key]);
                const badgeColor =
                  desc.expressionVariant === 'happy'
                    ? 'text-emerald-300'
                    : 'text-rose-300';

                return (
                  <div
                    key={desc.key}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-400/20 bg-[#10183B] p-4"
                  >
                    <div className="flex gap-3.5">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#070B1E] p-1">
                        <img
                          src={currentUrl}
                          alt={desc.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className={`text-[11px] font-semibold ${badgeColor}`}>
                          {desc.characterGroup} ·{' '}
                          {desc.expressionVariant === 'happy'
                            ? 'State Senang'
                            : 'State Berpikir / Kaget'}
                        </div>
                        <h4 className="mt-0.5 text-sm font-bold text-white">{desc.label}</h4>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                          {desc.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unggah Ekspresi</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleFileChange(desc.key, desc.label, e)}
                          className="sr-only"
                        />
                      </label>

                      {isCustomized ? (
                        <button
                          type="button"
                          onClick={() => {
                            onResetAsset(desc.key);
                            setUploadNotice(`Varian "${desc.label}" dikembalikan ke default.`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pakai Default</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Ekspresi Bawaan</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BAGIAN KARAKTER & ILUSTRASI TIM (TETAP DIPERTAHANKAN) */}
          <section aria-labelledby="character-assets-heading">
            <div className="mb-3">
              <h3 id="character-assets-heading" className="font-display text-lg font-bold text-white">
                Karakter, Maskot Rubah &amp; Ilustrasi Tim
              </h3>
              <p className="text-xs text-slate-400">
                Gambar karakter Aisyah, Kareem, Shameem, maskot Rubah, dan ilustrasi tim tetap
                dipertahankan. Anda juga dapat menggantinya di sini bila diperlukan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {characterAndTeamDescriptors.map((desc) => {
                const currentUrl = resolveAssetUrl(desc.key, customAssets);
                const isCustomized = Boolean(customAssets[desc.key]);

                return (
                  <div
                    key={desc.key}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#11193D] p-4"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-amber-400/20 bg-[#070B1E] p-1">
                        <img
                          src={currentUrl}
                          alt={desc.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-amber-300">
                          {desc.category} · {desc.recommendedRatio}
                        </div>
                        <h4 className="mt-0.5 text-sm font-bold text-white">{desc.label}</h4>
                        <p className="mt-1 truncate text-[11px] text-slate-400">
                          Default: {DEFAULT_GAME_ASSETS[desc.key]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-purple-500">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ganti Gambar</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleFileChange(desc.key, desc.label, e)}
                          className="sr-only"
                        />
                      </label>

                      {isCustomized ? (
                        <button
                          type="button"
                          onClick={() => {
                            onResetAsset(desc.key);
                            setUploadNotice(`Aset "${desc.label}" dikembalikan ke default.`);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-300 hover:underline"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pakai Default</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Aset Bawaan</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Catatan jalur kode */}
          <div className="rounded-xl border border-white/10 bg-[#121B42] px-4 py-3 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <FolderCode className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <div>
                <span className="font-semibold text-amber-200">Struktur Kode Rapi:</span> Path
                gambar default dapat diubah langsung di{' '}
                <code className="rounded bg-[#070B1E] px-1.5 py-0.5 text-amber-300">
                  src/config/assets.ts
                </code>{' '}
                (folder{' '}
                <code className="rounded bg-[#070B1E] px-1.5 py-0.5 text-amber-300">
                  /public/assets/game/
                </code>
                ).
              </div>
            </div>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0A1028] px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onResetAllAssets();
              setUploadNotice('Seluruh gambar dikembalikan ke aset bawaan.');
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Semua Aset</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-xs font-bold text-[#140E05] hover:bg-amber-300"
          >
            Simpan &amp; Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
