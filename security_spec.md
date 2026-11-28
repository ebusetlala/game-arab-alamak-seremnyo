# Security Specification — Rahasia Malam Global Leaderboard & Learning Events

## 1. Data Invariants

### Collection 1: `/leaderboard/{userId}`
1. **Strict Ownership & Identity Integrity**: Every leaderboard document ID `{userId}` MUST strictly equal `request.auth.uid`, match `^[a-zA-Z0-9_\-]+$`, and have `data.userId == request.auth.uid`.
2. **Verified Authentication Required**: Only authenticated users with `request.auth.token.email_verified == true` (Google Sign-In) can create, update, or delete their own leaderboard entry. Unverified or unauthenticated writes are denied.
3. **Zero-PII Public Collection**: Leaderboard documents NEVER contain email addresses, phone numbers, physical addresses, or OAuth metadata. Only public game stats (`displayName`, `avatarKey`, `coins`, `totalStars`, `badgeCount`, `score`, `createdAt`, `updatedAt`) are stored.
4. **Strict Schema & Bounds**:
   - Required & allowed keys strictly locked via `hasAll` + `hasOnly`.
   - `displayName`: `string`, length `1..40`.
   - `avatarKey`: `string` in `['aisyah', 'kareem', 'shameem', 'fox']`.
   - `coins`: `int`, `0..1000000`.
   - `totalStars`: `int`, `0..9`.
   - `badgeCount`: `int`, `0..6`.
   - `score`: `int`, `0..2000000`.
5. **Temporal Integrity & Immutability**:
   - On `create`: `createdAt == request.time` and `updatedAt == request.time`.
   - On `update`: `userId` and `createdAt` MUST remain immutable (`incoming().userId == existing().userId && incoming().createdAt == existing().createdAt`), `updatedAt == request.time`, and `affectedKeys()` MUST only touch `['displayName', 'avatarKey', 'coins', 'totalStars', 'badgeCount', 'score', 'updatedAt']`.
6. **Query Enforcement**: `allow list` explicitly requires `isSignedIn() && existing().score >= 0` so unauthenticated scraping and unconstrained reads are blocked.

### Collection 2: `/learning_events/{eventId}`
1. **Owner-Only Access (Read & Write)**: Unlike the public leaderboard, learning logs are personal to the player. Both `get` and `list` enforce `existing().userId == request.auth.uid`.
2. **Verified Authentication & Schema Integrity**: `create` and `delete` require `request.auth.token.email_verified == true`, valid `isValidId(eventId)`, and `data.userId == request.auth.uid`.
3. **Strict Bounds & Immutable Audit Log**:
   - `challengeId`: `1..32` matching `^[a-zA-Z0-9_\-]+$`.
   - `levelId`: `int` `1..3`.
   - `challengeType`: in `['lantern_vocab', 'scroll_arrange', 'dialogue_choice']`.
   - `isCorrect`: `bool`.
   - `wordsCount`: `int` `0..10`.
   - `coinsEarned`: `int` `0..200`.
   - `arabicTerm`: `string` `1..120`.
   - `createdAt == request.time` on `create`; `update` is strictly `false` (append-only).

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Yield `PERMISSION_DENIED`)
1. **Unauthenticated Write**: `create` on `/leaderboard/attackerUid` or `/learning_events/e1` with `auth: null`.
2. **Unverified Email Spoof**: `create` with `auth: { uid: 'u1', token: { email_verified: false } }`.
3. **Cross-User Impersonation (Leaderboard Path)**: User `u1` attempts `create` or `update` on `/leaderboard/u2`.
4. **Cross-User Event Injection**: User `u1` attempts `create` on `/learning_events/e1` with `userId: 'u2'`.
5. **Ghost / Shadow Field Injection**: `create` or `update` including extra key `isAdmin: true` or `email: 'leak@example.com'`.
6. **ID Poisoning**: `create` or `get` with invalid path variable (e.g., spaces/slashes or `> 128` chars).
7. **Text Overflow (Denial of Wallet)**: `displayName` `> 40` chars or `arabicTerm` `> 120` chars or empty string `""`.
8. **Invalid Enum**: `avatarKey: "hacker"` or `challengeType: "cheat_mode"`.
9. **Type Confusion / Bounds Overflow**: `score: "9999999"`, `levelId: 99`, `wordsCount: 500`, `coinsEarned: -5`.
10. **Client-Forged Timestamp**: `create` with `createdAt` set to a past client timestamp instead of `request.time`.
11. **Log Tampering / Immortal Field Mutation**: Attempting `update` on `/learning_events/e1` or altering `createdAt`/`userId` on `/leaderboard/u1`.
12. **Cross-User Learning Log Scrape**: User `u1` attempts `list` on `/learning_events` without `where('userId', '==', 'u1')` or `get` on another user's `/learning_events/{eventId}`.
