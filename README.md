# VATSALYA Lite

> Sanskrit for *parental love*. A volunteer-led platform that helps migrant and underserved children in Maharashtra keep learning when their families move.

VATSALYA Lite delivers one focused educational loop:
**Consent → Add Child (minimum data) → Baseline Level → Today's Teaching Plan → Teach Mode (offline) → 30-Second Log → Coordinator Progress → Learning Passport**.

---

## 🚀 Live Demo

| URL | Purpose |
|---|---|
| **[https://vatsalya-lite.vercel.app](https://vatsalya-lite.vercel.app)** | Primary production URL |
| **[https://vatsalya2.vercel.app](https://vatsalya2.vercel.app)** | Alternate URL |

### One-Click Demo Roles (login page → Instant Demo Access)

| Role | What you'll see |
|---|---|
| **Volunteer (Savitri)** | Today's plan, children list with levels, teach mode, quick log, passport |
| **Coordinator (Deepa)** | Full dashboard with KPIs, volunteer approval, child progress table, analytics |
| **Pending (Ramesh)** | Waiting screen for coordinator approval |
| **Admin (Anand)** | Full admin panel: users, villages, lesson library, system settings |

---

## 1. Quick Start (Local Development)

### Prerequisites
- Node 20 LTS
- pnpm (v10+)
- Docker & Supabase CLI (for local backend)

### Setup & Run
```bash
# Install dependencies
pnpm install

# Start local Supabase (Postgres, Auth, Studio)
supabase start
supabase db reset

# Seed starter curriculum (skills + lessons)
pnpm seed:content

# Seed synthetic demo data (villages, volunteers, children)
pnpm seed:demo

# Run web app locally
pnpm --filter web dev
```

App runs at `http://localhost:5173`.

---

## 2. Admin Bootstrap

No default passwords or hardcoded credentials. To create the first administrator:

```sql
UPDATE profiles
SET role = 'admin', status = 'active'
WHERE id = '<your-user-uuid>';
```

In demo mode, use the **Admin (Anand)** 1-click button on `/login`.

---

## 3. What Was Built

### Roles & Portals
| Role | Entry | Key Screens |
|---|---|---|
| Volunteer | `/login` → `/app` | Today's Plan, Children, Teach Mode, Quick Log, Urgent, Learning Passport |
| Coordinator | `/login` → `/coord` | Dashboard (KPIs, groups, progress table), Volunteer Vetting, Analytics, Safeguarding Console |
| Admin | `/login` → `/admin` | Users & Approvals, Villages, Lesson Library, System Settings |
| Partner (NGO/Hospital) | `/partners/register` → `/partners/dashboard` | Case intake, health metrics, service logs |

### Core User Loop (per AGENTS.md)
1. **Consent First** — database trigger blocks any child row without a valid consent
2. **Add Child** — alias, birth year, language only (data minimization)
3. **Baseline** — 5-minute reading + maths level ladder
4. **Today's Plan** — auto-generated from last session log
5. **Teach Mode** — step-by-step DO/SAY cards with live timer, works offline
6. **Quick Log** — 30-second attendance + 3-tap progress per child
7. **Learning Passport** — printable QR passport with case code, travels with child

### Safety Features
- 🔴 Urgent concern button on **every** authenticated screen
- Shows `1098` (Childline) and `112` (Emergency) **before anything else**
- Offline? Prefilled SMS link to safeguarding lead
- Session idle timeout enforced (30 min coordinator, 12 hr volunteer)

---

## 4. Architecture & Key Tenets

| Concern | Implementation |
|---|---|
| Consent before data | PostgreSQL trigger blocks child insert without consent row |
| Data minimization | No Aadhaar, caste, religion, phone, or photos ever stored |
| Area scoping | PostgreSQL Row Level Security — zero cross-village data leakage |
| Encrypted local data | Dexie + WebCrypto AES-GCM + PBKDF2 passphrase |
| Offline first | Dexie outbox with idempotent UUID writes |
| Error resilience | Global React ErrorBoundary, per-page loading/empty states |
| i18n | English + Marathi active; Hindi placeholder ready |
| PWA | Workbox app-shell caching via vite-plugin-pwa |

---

## 5. Tech Stack

| Layer | Choice |
|---|---|
| Language | TypeScript (frontend + edge functions) |
| Frontend | React 18, Vite, React Router 6 |
| Styling | Tailwind CSS 3 + CSS design tokens |
| Forms | react-hook-form + zod |
| State | TanStack Query |
| Backend | Supabase (PostgreSQL, Auth, RLS, Edge Functions) |
| Offline | Dexie (IndexedDB), hand-written outbox, WebCrypto |
| PWA | vite-plugin-pwa (Workbox) |
| i18n | i18next + react-i18next |
| Hosting | Vercel (frontend) + Supabase Cloud (India region) |

---

## 6. Human TODOs

See [`docs/HUMAN_TODO.md`](docs/HUMAN_TODO.md) for items that require:
- Native Marathi review of all UI strings
- Legal review of consent text (DPDP Act compliance)
- SMS provider API key (for offline urgent concern alerts)
- Real Supabase cloud project credentials
