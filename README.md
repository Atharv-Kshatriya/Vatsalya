# VATSALYA Lite

> Sanskrit for *parental love*. A volunteer-led platform that helps migrant and underserved children in Maharashtra keep learning when their families move.

VATSALYA Lite delivers one focused educational loop:
**Consent -> Add Child (minimum data) -> Baseline Level -> Today's Teaching Plan -> Teach Mode (offline) -> 30-Second Log -> Coordinator Progress -> Learning Passport**.

---

## 1. Quick Start

### Prerequisites
- Node 20 LTS
- pnpm (v10+ or v12+)
- Docker & Supabase CLI (for local backend)

### Setup & Run
```bash
# Install dependencies
pnpm install

# Start local Supabase (Postgres, Auth, Studio)
supabase start
supabase db reset

# Seed starter curriculum (16 skills + lessons)
pnpm seed:content

# Seed synthetic demo data (villages, volunteers, children)
pnpm seed:demo

# Run web app locally
pnpm --filter web dev
```

App runs at `http://localhost:5173`.

---

## 2. Admin Bootstrap Instructions
There are **no default passwords or hardcoded admin credentials**. To create the first administrator:

1. Sign up a new user via Supabase Auth or the `/apply` page.
2. In the Supabase SQL editor or CLI, run:
   ```sql
   UPDATE profiles
   SET role = 'admin', status = 'active'
   WHERE id = '<your-user-uuid>';
   ```
3. The user can now access administrative and coordinator panels.

---

## 3. Five-Minute Demo Script

1. **Coordinator Approves Volunteer**:
   - Coordinator opens `/coord/volunteers`.
   - Vetting checkboxes for *Code of conduct signed* and *Safeguarding orientation completed* are recorded.
   - Click **Verify & Activate** to enable the volunteer account.
2. **Volunteer Opens Today's Plan**:
   - Log in as the volunteer (`volunteer1@demo.example`).
   - The Home screen displays **"Today's plan is ready"** with reading/maths goals and zero-cost materials.
3. **Consent-First Child Registration**:
   - Tap **Add Child**. Step 0 requires parent/caregiver permission.
   - Child details (first name/alias only, approximate birth year, language).
   - Baseline level assessment assigns initial curriculum level.
4. **Teach Mode Offline**:
   - Disconnect internet / toggle airplane mode.
   - Start teaching mode: step-by-step timer, scripted `say` and `do` lines.
5. **30-Second Quick Log**:
   - Mark attendance and 3-tap progress (*Needs help*, *Practising*, *Got it*).
   - Reconnect to network; watch outbox sync idempotently.
6. **Next Day Plan Adaptation**:
   - Review tomorrow's plan: skills where >50% needed help automatically switch to variant B for review.
7. **Urgent Safety Concern**:
   - Floating red emergency button available on every screen.
   - Prominently displays Childline `1098` and Emergency `112`.
8. **Learning Passport**:
   - Open child profile and view printable 1-page milestone passport with anonymous case QR code.

---

## 4. Architecture & Key Tenets
- **Consent Before Data**: Database trigger blocks any child insert without a valid consent row.
- **Data Minimization**: Never stores Aadhaar, caste, religion, child phone, or photographs.
- **Area Scoping**: PostgreSQL Row Level Security guarantees zero cross-village visibility.
- **Encrypted Local Storage**: IndexedDB (Dexie) encrypted with WebCrypto AES-GCM and PBKDF2 passphrase.
