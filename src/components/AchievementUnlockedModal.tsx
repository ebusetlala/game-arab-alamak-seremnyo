import React, { useEffect } from 'react';
import { ArrowRight, Award, Sparkles } from 'lucide-react';
import { BadgeDefinition, WorldLevel } from '../types/game';
import { playSfx } from '../utils/audio';

interface AchievementUnlockedModalProps {
  isOpen: boolean;
  level: WorldLevel;
  badge: BadgeDefinition;
  soundEnabled: boolean;
  onContinue: () => void;
}

interface RelicMeta {
  englishName: string;
  indonesianName: string;
  medallionRimFrom: string;
  medallionRimTo: string;
  coreBg: string;
  glowColor: string;
  accentPillBg: string;
}

function getRelicMeta(badgeId: string): RelicMeta {
  switch (badgeId) {
    case 'badge-palace':
      return {
        englishName: 'Palace Key',
        indonesianName: 'Kunci Istana Malam',
        medallionRimFrom: '#FEF08A',
        medallionRimTo: '#B45309',
        coreBg: 'radial-gradient(circle at 32% 28%, #1E296B 0%, #0D1438 62%, #070A1F 100%)',
        glowColor: 'rgba(251, 191, 36, 0.55)',
        accentPillBg: 'from-amber-500/20 to-amber-700/15 border-amber-300/50 text-amber-200',
      };
    case 'badge-library':
      return {
        englishName: 'Rune Book',
        indonesianName: 'Kitab Rune Kuno',
        medallionRimFrom: '#E9D5FF',
        medallionRimTo: '#7E22CE',
        coreBg: 'radial-gradient(circle at 32% 28%, #2E175E 0%, #170B38 62%, #09061C 100%)',
        glowColor: 'rgba(192, 132, 252, 0.58)',
        accentPillBg: 'from-purple-500/25 to-indigo-700/20 border-purple-300/55 text-purple-100',
      };
    case 'badge-forest':
    default:
      return {
        englishName: 'Glowing Butterfly',
        indonesianName: 'Kupu-Kupu Bercahaya',
        medallionRimFrom: '#A7F3D0',
        medallionRimTo: '#047857',
        coreBg: 'radial-gradient(circle at 32% 28%, #0E3A46 0%, #082032 62%, #050F1E 100%)',
        glowColor: 'rgba(52, 211, 153, 0.55)',
        accentPillBg: 'from-emerald-500/25 to-teal-700/20 border-emerald-300/55 text-emerald-100',
      };
  }
}

const Shiny3DRelicSvg: React.FC<{ badgeId: string }> = ({ badgeId }) => {
  if (badgeId === 'badge-palace') {
    // 3D Palace Key (Kunci Istana Malam)
    return (
      <svg viewBox="0 0 140 140" className="h-32 w-32 drop-shadow-[0_14px_18px_rgba(0,0,0,0.65)]" aria-hidden="true">
        <defs>
          <linearGradient id="keyGoldMain" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="30%" stopColor="#FDE68A" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="keyGoldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FCD34D" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#78350F" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id="rubyGem" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="45%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
        </defs>

        {/* Bayangan 3D bawah kunci */}
        <ellipse cx="72" cy="116" rx="30" ry="7" fill="rgba(0,0,0,0.45)" />

        <g transform="rotate(-32 70 70)">
          {/* Cincin Kepala Kunci Bulan Sabit & Filigree */}
          <circle cx="44" cy="70" r="24" fill="url(#keyGoldMain)" stroke="#FFFBEB" strokeWidth="1.5" />
          <circle cx="44" cy="70" r="15" fill="#0B1333" stroke="#92400E" strokeWidth="2" />
          {/* Lapisan bevel 3D */}
          <circle cx="44" cy="70" r="20" fill="none" stroke="url(#keyGoldBevel)" strokeWidth="2.5" />

          {/* Permata Ruby 3D di tengah kepala kunci */}
          <polygon points="44,61 52,70 44,79 36,70" fill="url(#rubyGem)" stroke="#FFE4E6" strokeWidth="1" />
          <circle cx="42" cy="67" r="2" fill="#FFFFFF" opacity="0.85" />

          {/* Leher & Batang Silinder 3D */}
          <rect x="65" y="64" width="50" height="12" rx="5" fill="url(#keyGoldMain)" stroke="#78350F" strokeWidth="1" />
          <rect x="66" y="65.5" width="48" height="3.2" rx="1.5" fill="#FFFBEB" opacity="0.7" />
          <rect x="66" y="62" width="7" height="16" rx="2.5" fill="url(#keyGoldMain)" />

          {/* Gigi Kunci Bergaya Gerbang Istana */}
          <path
            d="M92 76 L92 94 L99 94 L99 86 L104 86 L104 96 L112 96 L112 76 Z"
            fill="url(#keyGoldMain)"
            stroke="#78350F"
            strokeWidth="1.2"
          />
          <rect x="94" y="77" width="3" height="15" fill="#FFFBEB" opacity="0.45" />
        </g>

        {/* Bintang kilau emas */}
        <path d="M104 28 L106.5 34 L112.5 36.5 L106.5 39 L104 45 L101.5 39 L95.5 36.5 L101.5 34 Z" fill="#FFFBEB" />
        <circle cx="32" cy="36" r="2.2" fill="#FDE68A" />
      </svg>
    );
  }

  if (badgeId === 'badge-library') {
    // 3D Rune Book (Kitab Rune Kuno)
    return (
      <svg viewBox="0 0 140 140" className="h-32 w-32 drop-shadow-[0_14px_18px_rgba(0,0,0,0.68)]" aria-hidden="true">
        <defs>
          <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#4C1D95" />
            <stop offset="100%" stopColor="#2E1065" />
          </linearGradient>
          <linearGradient id="bookPagesLeft" x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#E5CFA6" />
            <stop offset="70%" stopColor="#FDF6E7" />
            <stop offset="100%" stopColor="#D6B889" />
          </linearGradient>
          <linearGradient id="bookPagesRight" x1="0%" y1="20%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D6B889" />
            <stop offset="35%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#DEC295" />
          </linearGradient>
          <linearGradient id="runeGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        <ellipse cx="70" cy="116" rx="40" ry="8" fill="rgba(0,0,0,0.45)" />

        {/* Sampul keras 3D bagian bawah */}
        <path d="M18 52 L70 66 L122 52 L116 102 L70 112 L24 102 Z" fill="url(#bookCoverGrad)" stroke="url(#runeGold)" strokeWidth="2.4" />
        {/* Punggung buku */}
        <path d="M64 65 L76 65 L74 111 L66 111 Z" fill="#3B0764" stroke="#FBBF24" strokeWidth="1.2" />

        {/* Tumpukan tebal halaman perkamen kiri & kanan */}
        <path d="M23 48 C38 41, 56 44, 70 57 L70 100 C54 90, 38 89, 25 94 Z" fill="url(#bookPagesLeft)" stroke="#B8935E" strokeWidth="1.2" />
        <path d="M117 48 C102 41, 84 44, 70 57 L70 100 C86 90, 102 89, 115 94 Z" fill="url(#bookPagesRight)" stroke="#B8935E" strokeWidth="1.2" />

        {/* Siku logam emas di sudut sampul */}
        <path d="M18 52 L28 55 L26 63 L19 61 Z" fill="url(#runeGold)" />
        <path d="M122 52 L112 55 L114 63 L121 61 Z" fill="url(#runeGold)" />

        {/* Pita pembatas buku merah keemasan */}
        <path d="M68 98 L65 119 L70 114 L75 119 L72 98 Z" fill="#E11D48" stroke="#FDE68A" strokeWidth="0.9" />

        {/* Simbol Rune & Aksara Bercahaya melayang di atas halaman */}
        <g stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M40 62 L52 58 M42 70 L56 66 M44 78 L54 75" opacity="0.85" />
          <path d="M84 62 L98 66 M84 70 L96 74 M86 78 L96 81" opacity="0.85" />
        </g>
        {/* Sigil Rune Kristal Melayang di tengah atas */}
        <g>
          <polygon points="70,18 82,34 70,50 58,34" fill="rgba(56,189,248,0.28)" stroke="#7DD3FC" strokeWidth="2" />
          <polygon points="70,24 76,34 70,44 64,34" fill="#E0F2FE" />
          <circle cx="46" cy="34" r="2.2" fill="#FDE68A" />
          <circle cx="94" cy="32" r="2.4" fill="#C4B5FD" />
        </g>
      </svg>
    );
  }

  // Default / Level 3: 3D Glowing Butterfly (Kupu-Kupu Bercahaya)
  return (
    <svg viewBox="0 0 140 140" className="h-32 w-32 drop-shadow-[0_14px_18px_rgba(0,0,0,0.65)]" aria-hidden="true">
      <defs>
        <linearGradient id="wingUpperGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="45%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id="wingLowerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id="butterflyGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      <ellipse cx="70" cy="116" rx="34" ry="7" fill="rgba(0,0,0,0.42)" />

      {/* Sayap Atas Kiri & Kanan 3D Berkilau */}
      <path
        d="M68 62 C52 30, 16 20, 18 52 C20 72, 46 76, 67 68 Z"
        fill="url(#wingUpperGrad)"
        stroke="url(#butterflyGold)"
        strokeWidth="2.4"
      />
      <path
        d="M72 62 C88 30, 124 20, 122 52 C120 72, 94 76, 73 68 Z"
        fill="url(#wingUpperGrad)"
        stroke="url(#butterflyGold)"
        strokeWidth="2.4"
      />

      {/* Sayap Bawah Kiri & Kanan */}
      <path
        d="M67 72 C48 76, 26 90, 34 106 C44 118, 62 104, 68 84 Z"
        fill="url(#wingLowerGrad)"
        stroke="url(#butterflyGold)"
        strokeWidth="2.2"
      />
      <path
        d="M73 72 C92 76, 114 90, 106 106 C96 118, 78 104, 72 84 Z"
        fill="url(#wingLowerGrad)"
        stroke="url(#butterflyGold)"
        strokeWidth="2.2"
      />

      {/* Urat Sayap Emas & Titik Permata Sayap */}
      <path d="M62 59 Q40 44 27 46 M61 65 Q42 62 32 64" stroke="#FEF3C7" strokeWidth="1.5" fill="none" opacity="0.85" />
      <path d="M78 59 Q100 44 113 46 M79 65 Q98 62 108 64" stroke="#FEF3C7" strokeWidth="1.5" fill="none" opacity="0.85" />
      <circle cx="38" cy="48" r="5" fill="#FFFBEB" opacity="0.72" />
      <circle cx="102" cy="48" r="5" fill="#FFFBEB" opacity="0.72" />
      <circle cx="46" cy="95" r="3.4" fill="#FDE68A" opacity="0.85" />
      <circle cx="94" cy="95" r="3.4" fill="#FDE68A" opacity="0.85" />

      {/* Tubuh & Antena Emas 3D */}
      <ellipse cx="70" cy="70" rx="5.5" ry="20" fill="url(#butterflyGold)" stroke="#FFFBEB" strokeWidth="1" />
      <circle cx="70" cy="48" r="4.8" fill="url(#butterflyGold)" />
      <path d="M68 44 Q60 30 52 32 M72 44 Q80 30 88 32" stroke="#FDE68A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="52" cy="32" r="2.2" fill="#FFFBEB" />
      <circle cx="88" cy="32" r="2.2" fill="#FFFBEB" />

      {/* Serbuk Cahaya */}
      <path d="M70 18 L72 23 L77 25 L72 27 L70 32 L68 27 L63 25 L68 23 Z" fill="#FFFBEB" />
      <circle cx="24" cy="84" r="2" fill="#A7F3D0" />
      <circle cx="116" cy="84" r="2" fill="#FDE68A" />
    </svg>
  );
};

export const AchievementUnlockedModal: React.FC<AchievementUnlockedModalProps> = ({
  isOpen,
  level,
  badge,
  soundEnabled,
  onContinue,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    playSfx('crystal', soundEnabled);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault();
        playSfx('click', soundEnabled);
        onContinue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, soundEnabled, onContinue]);

  if (!isOpen) return null;

  const relic = getRelicMeta(badge.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievement-unlocked-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#040714]/88 p-4 backdrop-blur-md"
    >
      <div className="animate-character-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#161F4D] via-[#0E1538] to-[#080C24] p-6 text-center text-white shadow-[0_24px_70px_rgba(4,6,18,0.9)] sm:p-8">
        {/* Sinar latar lembut di belakang lencana */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: relic.glowColor }}
        />

        {/* Label Atas Achievement Unlocked */}
        <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-3.5 py-1 text-xs font-bold tracking-wider text-amber-200 uppercase">
          <Award className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>Achievement Unlocked</span>
        </div>

        {/* Medali Badge 3D Mengkilap Unik Per Level */}
        <div className="relative z-10 mx-auto my-6 flex h-44 w-44 items-center justify-center">
          {/* Sinar Bintang Berputar di Belakang Medali */}
          <div
            aria-hidden="true"
            className="animate-badge-sunburst pointer-events-none absolute -inset-5 rounded-full opacity-55"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(253, 230, 138, 0.28) 0deg 10deg, transparent 10deg 26deg)',
              maskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
              WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
            }}
          />

          {/* Bingkai Medali 3D Bevel + Efek Kilau Menggeser */}
          <div className="animate-badge-3d-reveal relative flex h-40 w-40 items-center justify-center">
            <div
              className="animate-badge-3d-float relative flex h-full w-full items-center justify-center overflow-hidden rounded-full p-[5px] shadow-[0_18px_38px_rgba(0,0,0,0.65),inset_0_2px_6px_rgba(255,255,255,0.65)]"
              style={{
                background: `linear-gradient(145deg, ${relic.medallionRimFrom}, ${relic.medallionRimTo})`,
              }}
            >
              <div
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-white/25 shadow-[inset_0_8px_18px_rgba(0,0,0,0.72)]"
                style={{ background: relic.coreBg }}
              >
                <Shiny3DRelicSvg badgeId={badge.id} />

                {/* Kilau Cahaya Diagonal Menyapu Permukaan 3D */}
                <div
                  aria-hidden="true"
                  className="animate-badge-shine-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Nama Artefak & Badge Level */}
        <div className="relative z-10">
          <div
            className={`mx-auto inline-flex items-center gap-1.5 rounded-lg border bg-gradient-to-r px-3 py-1 text-xs font-semibold ${relic.accentPillBg}`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Relik Dunia {level.id}: {relic.englishName} ({relic.indonesianName})
            </span>
          </div>

          <p
            lang="ar"
            dir="rtl"
            className="font-arabic mt-3 text-xl font-bold text-amber-200"
          >
            {badge.arabicTitle}
          </p>

          <h2
            id="achievement-unlocked-title"
            className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl"
          >
            {badge.title}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {badge.description}
          </p>

          <button
            type="button"
            onClick={() => {
              playSfx('click', soundEnabled);
              onContinue();
            }}
            className="btn-gold-hover mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-[#140E05] shadow-lg transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <span>Klaim Lencana &amp; Lihat Hasil</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
