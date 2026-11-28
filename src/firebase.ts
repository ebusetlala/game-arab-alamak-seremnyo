import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { ChallengeType, LeaderboardAvatarKey } from './types/game';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const LEADERBOARD_LIMITS = {
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 40,
  USER_ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ALLOWED_AVATARS: ['aisyah', 'kareem', 'shameem', 'fox'] as const,
  COINS_MAX: 1000000,
  STARS_MAX: 9,
  BADGES_MAX: 6,
  SCORE_MAX: 2000000,
};

export const LEARNING_EVENT_LIMITS = {
  CHALLENGE_ID_MAX: 32,
  CHALLENGE_ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  LEVEL_MIN: 1,
  LEVEL_MAX: 3,
  WORDS_MAX: 10,
  COINS_MAX: 200,
  ARABIC_TERM_MAX: 120,
};

export function sanitizeDisplayName(raw: string | null | undefined): string {
  const trimmed = (raw || '').replace(/\s+/g, ' ').trim();
  if (!trimmed) return 'Penjelajah Malam';
  return trimmed.slice(0, LEADERBOARD_LIMITS.DISPLAY_NAME_MAX);
}

export function sanitizeAvatarKey(raw: string | null | undefined): LeaderboardAvatarKey {
  if (
    raw === 'aisyah' ||
    raw === 'kareem' ||
    raw === 'shameem' ||
    raw === 'fox'
  ) {
    return raw;
  }
  return 'aisyah';
}

export function sanitizeChallengeId(raw: string): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_-]/g, '');
  return (cleaned || 'challenge').slice(0, LEARNING_EVENT_LIMITS.CHALLENGE_ID_MAX);
}

export function sanitizeArabicTerm(raw: string | null | undefined): string {
  const trimmed = (raw || '').replace(/\s+/g, ' ').trim();
  if (!trimmed) return 'كَلِمَةٌ';
  return trimmed.slice(0, LEARNING_EVENT_LIMITS.ARABIC_TERM_MAX);
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export function computeLeaderboardScore(
  coins: number,
  totalStars: number,
  badgeCount: number
): number {
  const safeCoins = clampInt(coins, 0, LEADERBOARD_LIMITS.COINS_MAX);
  const safeStars = clampInt(totalStars, 0, LEADERBOARD_LIMITS.STARS_MAX);
  const safeBadges = clampInt(badgeCount, 0, LEADERBOARD_LIMITS.BADGES_MAX);
  return clampInt(
    safeCoins + safeStars * 150 + safeBadges * 100,
    0,
    LEADERBOARD_LIMITS.SCORE_MAX
  );
}

export async function recordLearningEvent(
  userId: string,
  payload: {
    challengeId: string;
    levelId: number;
    challengeType: ChallengeType;
    isCorrect: boolean;
    wordsCount: number;
    coinsEarned: number;
    arabicTerm: string;
    deterministicId?: string;
  }
): Promise<void> {
  if (!LEADERBOARD_LIMITS.USER_ID_PATTERN.test(userId)) return;

  const safeChallengeId = sanitizeChallengeId(payload.challengeId);
  const rawEventId =
    payload.deterministicId ||
    `${userId}_${safeChallengeId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const safeEventId = rawEventId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const docPath = `learning_events/${safeEventId}`;
  const docRef = doc(db, 'learning_events', safeEventId);

  if (payload.deterministicId) {
    try {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) return;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
    }
  }

  try {
    await setDoc(docRef, {
      userId,
      challengeId: safeChallengeId,
      levelId: clampInt(
        payload.levelId,
        LEARNING_EVENT_LIMITS.LEVEL_MIN,
        LEARNING_EVENT_LIMITS.LEVEL_MAX
      ),
      challengeType: payload.challengeType,
      isCorrect: Boolean(payload.isCorrect),
      wordsCount: clampInt(
        payload.wordsCount,
        0,
        LEARNING_EVENT_LIMITS.WORDS_MAX
      ),
      coinsEarned: clampInt(
        payload.coinsEarned,
        0,
        LEARNING_EVENT_LIMITS.COINS_MAX
      ),
      arabicTerm: sanitizeArabicTerm(payload.arabicTerm),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}
