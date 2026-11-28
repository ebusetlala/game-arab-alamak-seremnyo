export type CharacterId =
  | 'aisyah'
  | 'kareem'
  | 'shameem'
  | 'fox'
  | 'wiseOwl'
  | 'wingedCat'
  | 'crystalChameleon';

export type ChallengeType = 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice';

export type MascotMood = 'idle' | 'clicked' | 'happy' | 'confused';

export type CharacterExpression = 'normal' | 'happy' | 'thinking';

export type CharacterReactionState = 'normal' | 'happy' | 'wrong' | 'hint';

export type GameScreen =
  | 'TITLE_MENU'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'BADGES'
  | 'LEADERBOARD';

export type LeaderboardAvatarKey = 'aisyah' | 'kareem' | 'shameem' | 'fox';

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarKey: LeaderboardAvatarKey;
  coins: number;
  totalStars: number;
  badgeCount: number;
  score: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  roleTitle: string;
  specialty: string;
  accentColor: string;
  description: string;
}

export interface VocabOption {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface Challenge {
  id: string;
  type: ChallengeType;
  speaker: CharacterId;
  stageBadge: string;
  storyIntro: string;
  questionPrompt: string;
  /** Teks Arab utama (berharakat lengkap) untuk dibaca dan didengar via Web Speech API */
  arabicPrompt: string;
  transliteration: string;
  /** Bantuan dari Bola Kristal Aisyah */
  crystalHint: string;
  /** Penjelasan kosakata setelah jawaban benar */
  masteryNote: string;
  rewardCoins: 50 | 100;

  /** Khusus tipe 'lantern_vocab' & 'dialogue_choice': pilihan ganda */
  options?: VocabOption[];
  correctOptionId?: string;
  /** Label benda/petunjuk yang disorot lentera Shameem */
  lanternTargetLabel?: string;

  /** Khusus tipe 'scroll_arrange': menyusun potongan kata Arab menjadi kalimat/frasa benar */
  orderedFragments?: string[];
  scrambledFragments?: string[];
  expectedTranslation?: string;
}

export interface WorldLevel {
  id: number;
  title: string;
  arabicTitle: string;
  subtitle: string;
  description: string;
  backgroundAssetKey: 'level1Bg' | 'level2Bg' | 'level3Bg';
  themeAccent: string;
  challenges: Challenge[];
  badgeId: string;
  cinematicHook?: {
    guideId: 'aisyah' | 'kareem' | 'shameem';
    arabicHook: string;
    storyHook: string;
  };
}

export interface BadgeDefinition {
  id: string;
  title: string;
  arabicTitle: string;
  description: string;
  requirementLabel: string;
  iconType: 'palace' | 'library' | 'forest' | 'lantern' | 'scroll' | 'stars';
}

export interface LevelProgress {
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestCoins: number;
}

export interface PlayerProgress {
  coins: number;
  levels: Record<number, LevelProgress>;
  unlockedBadges: string[];
  lanternSuccessCount: number;
  scrollSuccessCount: number;
  solvedChallengeIds?: string[];
  tutorialCompleted?: boolean;
  seenTutorialLevels?: number[];
  soundEnabled: boolean;
  ambientEnabled: boolean;
  voiceoverEnabled: boolean;
  arabicFont: 'amiri' | 'naskh';
  lastDailyBonusDate?: string;
  lastDailyBonusClaimedDate?: string;
  dailyBonusStreak?: number;
  lastDailyBonusCoins?: number;
  challengeStreak?: number;
  lastChallengeCompletedDate?: string;
  dailyChallengeCompletedDates?: string[];
}

export interface QuickChatReaction {
  nonce: number;
  phraseId: string;
  replyArabic: string;
  replyTransliteration: string;
  replyMeaning: string;
  animStyle: 'jump' | 'nod' | 'sparkle';
}

export interface LearningEventRecord {
  id: string;
  userId: string;
  challengeId: string;
  levelId: number;
  challengeType: ChallengeType;
  isCorrect: boolean;
  wordsCount: number;
  coinsEarned: number;
  arabicTerm: string;
  createdAtMs: number;
}

export interface FloatingReward {
  id: number;
  amount: number;
  label: string;
}
