# VATSALYA Deployment Guide

## 1. Supabase Cloud Configuration
- **Demo project region**: Mumbai (`ap-south-1`). Region selection is a data-location choice, not a substitute for legal review.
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

## 2. Frontend Hosting (Netlify)

The repository root contains `netlify.toml`; connect the Git repository to Netlify
and use the repository root as the base directory. Netlify will install the pnpm
workspace, run the configured build, and publish `web/dist`. The Vite build copies
`web/public/_redirects` (SPA fallback) and `web/public/_headers` (security headers)
into the publish directory.

- **Build command**: `pnpm --filter web build`
- **Publish directory**: `web/dist`
- **Node version**: 20 (configured in `netlify.toml`)
- **Environment variables** (Netlify Site configuration → Environment variables):
  - `VITE_SUPABASE_URL`: Supabase project URL
  - `VITE_SUPABASE_ANON_KEY`: Supabase anon public key
  - `VITE_DEMO_MODE`: `true` for the synthetic demo; `false` for an approved pilot

Set the deployed Netlify URL as an allowed redirect URL in Supabase Auth before
using login links. Do not add service-role keys or other server secrets as `VITE_`
variables. Netlify deploys a static frontend only; Supabase remains a separately
hosted backend.

### Netlify deployment checklist

1. Import this Git repository into the intended Netlify team/site, with the root as base.
2. Add the three `VITE_` variables above using the intended Supabase project values.
3. Deploy and confirm the production URL, SPA deep links, and Supabase Auth redirects.

Netlify site creation and the first deploy must be completed from an authenticated
Netlify account. No Netlify CLI or connected Netlify account is available in this
workspace session.

## 3. Existing Frontend Hosting (Cloudflare Pages / Vercel)
- **Framework Preset**: Vite
- **Build Command**: `pnpm --filter web build`
- **Output Directory**: `web/dist`
- **Environment Variables**:
  - `VITE_SUPABASE_URL`: Supabase project URL
  - `VITE_SUPABASE_ANON_KEY`: Supabase anon public key
  - `VITE_DEMO_MODE`: `true` for demo environment, `false` for live pilot.

## 4. Existing Production Deployment Status
- **Production URL**: [https://vatalya20.vercel.app](https://vatalya20.vercel.app)
- **Deployment Target**: Vercel (Production)
- **Headers & CSP**: Configured via root `vercel.json`; Cloudflare Pages uses `web/public/_headers`
- **PWA Service Worker**: Active and caching app shell offline.

### Current deployment readiness

The frontend is deployed to Vercel and configured to use Supabase project `zimgkctvxqiirgzkpsxh` in Mumbai (`ap-south-1`) in demo mode. The project has the application schema and synthetic curriculum. Keep demo mode on and use synthetic data only. The pilot must use a separate Supabase project with `VITE_DEMO_MODE=false`, created after safeguarding, legal, translation and backup-review gates are complete.

The hosted database has migrations through `0006_urgent_automation.sql`, 16 skills, 39 synthetic lessons, and both Edge Functions. The urgent insert webhook and ten-minute escalation are wired through `pg_net`, `pg_cron`, and Supabase Vault. SMS delivery remains log-only until an SMS provider is selected and implemented.

Deployment setup and follow-up:

1. This demo is published at the Production URL above. Vercel Production contains the Supabase URL, anon key, and `VITE_DEMO_MODE=true`.
2. Supabase Auth uses the deployed URL and its exact redirect allowlist.
3. Create a separate pilot Supabase project after the human TODO gates; bootstrap its admin and configure the frontend with `VITE_DEMO_MODE=false` before any real-family pilot.
4. Configure an SMS provider before expecting external safeguarding alerts; current notifications are recorded in the app as log-only.

## 5. Application Routes (Complete)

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

## 6. 1-Click Instant Demo Access
All 4 roles have instant 1-click demo buttons on the login page:
- **Volunteer** → `savitri.gaikwad@demo.example` → `/app`
- **Coordinator** → `coordinator@demo.example` → `/coord`
- **Pending Volunteer** → `pending@demo.example` → `/pending`
- **Admin** → `admin@demo.example` → `/admin`

**Direct App Link**: [https://vatsalya-lite.vercel.app/login](https://vatsalya-lite.vercel.app/login)

## 7. Architecture Notes
- **Offline-first**: Dexie (IndexedDB) + hand-written outbox queue; all writes are idempotent UUIDs.
- **Encryption**: WebCrypto AES-GCM for locally cached sensitive data.
- **i18n**: English + Marathi active; Hindi placeholder in place. `TODO(human): Native Marathi review`.
- **Error handling**: Global React ErrorBoundary in `main.tsx` + per-page loading/empty states.
- **PWA**: vite-plugin-pwa with Workbox app-shell caching; service worker active.
- **CSP**: Strict Content-Security-Policy configured in `_headers` and `vercel.json`.
