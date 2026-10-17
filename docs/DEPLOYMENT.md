# VATSALYA Deployment Guide

## 1. Supabase Cloud Configuration
- **Region**: India region (e.g. `ap-south-1` Mumbai) for data localization under DPDP Act.
- Apply migrations:
  ```bash
  supabase db push
  ```
- Seed starter curriculum:
  ```bash
  pnpm seed:content
  ```
- Deploy Edge Functions:
  ```bash
  supabase functions deploy notify-urgent
  supabase functions deploy escalate-urgent
  ```
- Configure Webhook on `urgent_concerns` `INSERT` calling `notify-urgent` with `WEBHOOK_SECRET`.

## 2. Frontend Hosting (Cloudflare Pages / Vercel)
- **Framework Preset**: Vite
- **Build Command**: `pnpm --filter web build`
- **Output Directory**: `web/dist`
- **Environment Variables**:
  - `VITE_SUPABASE_URL`: Supabase project URL
  - `VITE_SUPABASE_ANON_KEY`: Supabase anon public key
  - `VITE_DEMO_MODE`: `true` for demo environment, `false` for live pilot.

## 3. Production Deployment Status
- **Primary Clean URL**: [https://vatsalya-lite.vercel.app](https://vatsalya-lite.vercel.app)
- **Alternate Clean URL**: [https://vatsalya2.vercel.app](https://vatsalya2.vercel.app)
- **Deployment Target**: Vercel (Production)
- **Headers & CSP**: Configured via `web/vercel.json` and `web/public/_headers`
- **PWA Service Worker**: Active and caching app shell offline.

## 4. Application Routes (Complete)

### Public Routes
| Path | Page |
|---|---|
| `/` | Home (Hero, Role Cards, Footer) |
| `/about` | About VATSALYA |
| `/features` | Platform Features |
| `/volunteers` | For Volunteers |
| `/how-it-works` | How It Works |
| `/partners` | Partners & NGOs |
| `/partners/register` | Partner Registration Portal |
| `/partners/dashboard` | Partner Case Dashboard |
| `/district` | District Info |
| `/resources` | Help & Resources |
| `/login` | Login (with 4 demo role buttons) |
| `/apply` | Volunteer Application |
| `/safety` | Child Safety & Childline |
| `/privacy` | Privacy Policy |
| `/pending` | Pending Approval Screen |
| `/verify/cert/:certCode` | Volunteer Credential Verification |

### Authenticated — Volunteer (`/app`)
| Path | Page |
|---|---|
| `/app` | Volunteer Home (Today's Plan + Progress) |
| `/app/children` | Children List (search, filter, levels) |
| `/app/children/new` | Add Child (Consent → Baseline) |
| `/app/children/:id` | Child Profile (history, passport, withdraw) |
| `/app/children/:id/baseline` | Baseline Re-check |
| `/app/plan/today` | Plan Overview & Swap |
| `/app/teach/:planId` | Teach Mode (step timer, DO/SAY) |
| `/app/log/:sessionId` | Quick Log (attendance + 3-tap progress) |
| `/app/sync` | Offline Sync Status |
| `/app/more` | Settings, Profile, Language Toggle |
| `/app/urgent` | Urgent Concern Filing |
| `/app/transfer/receive` | Receive Migrant Child (Passport QR) |
| `/print/passport/:childId` | Learning Passport Print View |

### Authenticated — Coordinator (`/coord`)
| Path | Page |
|---|---|
| `/coord` | Coordinator Dashboard (KPIs, Groups, Progress) |
| `/coord/volunteers` | Volunteer Vetting & Approval |
| `/coord/groups` | Group Management |
| `/coord/analytics` | District Analytics |
| `/coord/urgent` | Safeguarding Console (Lead only) |

### Authenticated — Admin (`/admin`)
| Path | Page |
|---|---|
| `/admin` | Admin Panel (Users, Villages, Lessons, Settings) |

## 5. 1-Click Instant Demo Access
All 4 roles have instant 1-click demo buttons on the login page:
- **Volunteer** → `savitri.gaikwad@demo.example` → `/app`
- **Coordinator** → `coordinator@demo.example` → `/coord`
- **Pending Volunteer** → `pending@demo.example` → `/pending`
- **Admin** → `admin@demo.example` → `/admin`

**Direct App Link**: [https://vatsalya-lite.vercel.app/login](https://vatsalya-lite.vercel.app/login)

## 6. Architecture Notes
- **Offline-first**: Dexie (IndexedDB) + hand-written outbox queue; all writes are idempotent UUIDs.
- **Encryption**: WebCrypto AES-GCM for locally cached sensitive data.
- **i18n**: English + Marathi active; Hindi placeholder in place. `TODO(human): Native Marathi review`.
- **Error handling**: Global React ErrorBoundary in `main.tsx` + per-page loading/empty states.
- **PWA**: vite-plugin-pwa with Workbox app-shell caching; service worker active.
- **CSP**: Strict Content-Security-Policy configured in `_headers` and `vercel.json`.
