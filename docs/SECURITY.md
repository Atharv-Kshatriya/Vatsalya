# VATSALYA Security Model and Threat Mitigations

## 1. Principles
- **Consent-First**: No child record can exist in PostgreSQL without an active, non-withdrawn consent record (enforced via database trigger `children_require_consent`).
- **Data Minimization**: Only child first name/alias, birth year, home language, and village/group are captured. Never store Aadhaar, caste, religion, photographs, or precise GPS.
- **Row Level Security (RLS)**: Enforced directly at the database layer. Client role claims are never trusted; role, status, and village scope are evaluated from `profiles` and `volunteer_villages`.
- **Offline Cryptographic Storage**: Local client caches (Dexie) containing children profiles, drafts, and outbox payloads are encrypted using WebCrypto AES-GCM with PBKDF2 key derivation from a user-supplied device passphrase.

## 2. Authentication and Known Trade-offs
- `supabase-js` maintains session tokens in `localStorage`.
- Mitigations:
  1. Strict Content-Security-Policy (CSP) headers blocking all unauthorized scripts and styles.
  2. Short JWT token expiry.
  3. Idle timeout (30 minutes for coordinators/admins, 12 hours for volunteers).
  4. Device PIN / Passphrase lock screen on backgrounding after 5 minutes.
  5. Sign out purges decrypted tables in Dexie and wipes encryption keys from browser memory.

## 3. Remote Account Revocation
- Setting a user profile `status = 'disabled'` immediately revokes RLS access on the server.
- Unsynced local drafts on a disconnected lost phone cannot be remotely purged until the phone reconnects; local device lock and AES-GCM passphrase serve as protection.

## 4. Backup and Data Retention
- Supabase point-in-time recovery and automated daily backups.
- Backups retain historical records until aged out.
- Retention rules: `TODO(human)` to establish legal data retention limits with the governing NGO.
