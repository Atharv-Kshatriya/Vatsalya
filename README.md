# VATSALYA Lite

**VATSALYA** (Sanskrit for *parental love*) is a volunteer-led learning support platform for migrant and underserved children in Maharashtra. It helps learning continue when a family moves by giving volunteers a practical lesson plan, a lightweight way to record each session, and a printable learning passport.

> **Environment notice:** The hosted site is a synthetic-data demonstration. Do not enter real child or safeguarding information there. A separate pilot deployment must be prepared after the human, legal, safeguarding, translation, and backup checks in [`docs/HUMAN_TODO.md`](docs/HUMAN_TODO.md).

## Project at a glance

VATSALYA Lite is organized around one repeatable learning loop:

```text
Guardian consent
    → minimum child record
    → reading and maths baseline
    → today's group lesson plan
    → teach with step-by-step guidance
    → attendance and quick progress log
    → coordinator review
    → printable learning passport
```

The aim is to help a volunteer know what to teach before arriving, keep useful learning history across moves, and give coordinators a clear view of attendance and progress without collecting unnecessary child data.

## Who uses it

| Role | Main responsibilities |
|---|---|
| **Volunteer** | Work with children and groups in assigned villages, record consent, add child records, complete baselines, teach plans, log sessions, and raise urgent concerns. |
| **Coordinator** | Work within assigned villages, review attendance and progress, manage groups, and approve/vet volunteers. A coordinator with the safeguarding-lead flag can access and manage urgent concerns. |
| **Admin** | Manage system users, roles, villages, and lesson content. The intended security model keeps routine child-record access away from admins. |

New volunteer accounts start pending. Activation requires the conduct and orientation records to be present. Access scope and role are intended to be enforced by Supabase policies and database records, not by trusting values supplied by the browser.

## How the application works

### 1. Consent and child onboarding

The volunteer records guardian consent before saving a child. The child record is deliberately limited to a first name or alias, birth year, home language, village, and group. A database trigger rejects a child insert unless it references a valid, non-withdrawn consent from the same village. Consent withdrawal marks linked child records withdrawn and blanks the identifying fields.

### 2. Baseline and group learning

The volunteer records a starting reading and maths level. Children are associated with a village group. Group settings inform the plan, including session length, teaching days, language, and available materials.

### 3. Plan and teach

The planner assembles lesson blocks from the group's level and the content library. Teach Mode presents the lesson in ordered steps (including facilitator prompts and actions) so that a volunteer can guide a session without designing it on the spot. Coordinators can review plans and lesson content through their available screens.

### 4. Session log and progress

After teaching, the volunteer records attendance and a small progress rating for the skills practised. These records inform coordinator progress views and future planning. Client-generated UUIDs support safe retries when records are queued offline.

### 5. Learning passport

A printable passport summarizes a child's learning progress for continuity when a family moves. The QR code is intended to contain only the random case code, not a child's personal details. The passport supports human-to-human transfer; digital partner transfer and cross-area matching are not part of the core Lite scope.

### 6. Safeguarding

An urgent-concern action is available in the volunteer experience. The safety flow presents emergency contacts (1098 and 112) first. The design supports an offline prefilled SMS link containing only the concern category and village code. Concern review is restricted to safeguarding leads. SMS provider delivery is not configured in the demo; current deployment notes describe notifications as log-only until a provider is selected and implemented. Follow [`docs/SAFEGUARDING.md`](docs/SAFEGUARDING.md) and local safeguarding procedures for the operational details.

## Product and data principles

- **Consent before data:** enforce consent in PostgreSQL as well as in onboarding screens.
- **Collect the minimum:** no child Aadhaar, caste, religion, precise GPS, photographs, or phone numbers; no guardian phone collection in Lite.
- **Village-level access control:** PostgreSQL Row Level Security (RLS) scopes child and operational data to assigned villages.
- **Server-side identity:** role, account status, safeguarding authority, and village scope are read from database records.
- **Offline resilience:** Dexie stores local app data; the outbox queues UUID-keyed writes for retry. Local sensitive data is protected with WebCrypto AES-GCM and a passphrase-derived key.
- **Privacy-conscious outputs:** do not put sensitive child data in logs, URLs, QR codes, analytics, or error messages.
- **Visible demo data:** demo access and synthetic records are for product evaluation, not real service delivery.

See [`docs/SECURITY.md`](docs/SECURITY.md) for the threat model and known session-storage trade-offs, [`docs/DATA_DICTIONARY.md`](docs/DATA_DICTIONARY.md) for data fields, and [`docs/SAFEGUARDING.md`](docs/SAFEGUARDING.md) for safety guidance.

## Current application surfaces

The codebase includes public information pages and role-specific application routes. The public site explains the service and provides login/application entry points. The authenticated volunteer experience covers today's plan, children, onboarding, teaching, logging, offline sync, urgent concerns, and passports. Coordinator screens cover dashboards, volunteer vetting, groups, attendance/progress, and safeguarding. The admin area covers system administration and lesson management.

The repository also contains partner and district-oriented pages/routes. These are additional application surfaces in the current codebase; partner portals, referrals, cross-area transfer, and district/state dashboards are outside the VATSALYA Lite core product scope described in the build guide. Treat them as experimental or planned unless separately reviewed and explicitly enabled for a deployment.

## Technology stack

| Area | Technology |
|---|---|
| Language | TypeScript (application, scripts, and Supabase Edge Functions) |
| Package manager | pnpm workspace |
| Frontend | React 18, Vite, React Router 6 |
| Styling | Tailwind CSS 3 and CSS design tokens |
| Forms and validation | React Hook Form and Zod |
| Server state | TanStack Query |
| Backend | Supabase Auth, PostgreSQL, Row Level Security, and Edge Functions (Deno) |
| Offline data | Dexie / IndexedDB, hand-written outbox, WebCrypto AES-GCM |
| PWA | `vite-plugin-pwa` and Workbox app-shell caching |
| Localization | i18next and react-i18next; English and Marathi, with Hindi resources present |
| Icons and QR | lucide-react and `qrcode` |
| Tests | Vitest and Playwright |
| Hosting | Vercel frontend and Supabase Cloud backend for the current synthetic demo; deployment notes also document Netlify/Cloudflare Pages options |

Fonts are self-hosted through `@fontsource` packages, including Poppins, Noto Sans, Noto Sans Devanagari, and Kalam. See [`web/package.json`](web/package.json) for exact versions and dependencies.

## Repository map

```text
.
├── AGENTS.md                 # Product, engineering, and implementation guide
├── README.md                 # Project overview and developer entry point
├── docs/                     # Security, safeguarding, deployment, data, and human TODOs
├── scripts/                  # Content and synthetic demo seed scripts
├── supabase/
│   ├── migrations/            # PostgreSQL schema, functions, RLS, views, operations
│   ├── functions/             # Urgent notification and escalation Edge Functions
│   ├── content/               # Skills and lesson-card JSON
│   ├── tests/                 # RLS tests
│   └── seed.sql               # Local synthetic village seed data
├── web/
│   ├── src/pages/             # Public and role-specific pages
│   ├── src/features/          # Feature components, including consent
│   ├── src/lib/               # Supabase, offline store, outbox, planner, i18n
│   ├── src/locales/           # English, Marathi, and Hindi resource files
│   └── public/                # PWA icons, images, and hosting headers/redirects
└── package.json               # Workspace scripts
```

## Run locally

### Prerequisites

- Node.js 20 LTS
- pnpm (the repository is configured for pnpm)
- Docker and the Supabase CLI for a local backend

### Install and start

```bash
pnpm install
supabase start
supabase db reset
pnpm seed:content
pnpm seed:demo
pnpm dev
```

The web app is served at `http://localhost:5173`. The seed scripts use synthetic content and demo records. Do not use real child data for local development.

### Environment configuration

Copy `.env.example` to the appropriate local environment files as needed. The Vite application reads the public variables from `web/.env.local`:

```dotenv
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=your-local-anon-key
VITE_DEMO_MODE=true
```

Server-side scripts and Edge Functions may use these server-only variables:

```dotenv
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=your-local-service-role-key
SMS_PROVIDER_API_KEY=
SMS_PROVIDER_SENDER=
DEMO_USER_PASSWORD=change-me-locally
```

Never expose `SUPABASE_SERVICE_ROLE_KEY` or other secrets through a `VITE_` variable, commit them, or place them in a public client bundle. Keep `.env*` files out of version control except the example file.

### First administrator

There are no default production credentials. For a local Supabase instance, create a user through Supabase Auth and promote that profile from the SQL editor:

```sql
update profiles
set role = 'admin', status = 'active'
where id = '<your-user-uuid>';
```

For the hosted synthetic demo, the login page provides one-click demo role access. Demo users and credentials are not production accounts; do not copy them into a real deployment.

## Useful commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Type-check and build the web app into `web/dist` |
| `pnpm lint` | Run ESLint on the web source |
| `pnpm typecheck` | Run TypeScript checking |
| `pnpm test` | Run planner and style unit tests |
| `pnpm test:rls` | Run the RLS test suite |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm seed:content` | Load skills and lessons into the configured Supabase project |
| `pnpm seed:demo` | Create synthetic demo records in the configured Supabase project |

Run seed commands only when the environment points at the intended local or synthetic demo project.

## Database and backend

Supabase migrations are in `supabase/migrations/`. They define the application schema, PostgreSQL functions and triggers, RLS policies, views, transfer/operations additions, and urgent-concern automation. RLS is central to the security design: the browser must not be treated as the authority for role or village access.

Lesson skills and lesson cards are maintained as JSON under `supabase/content/` and loaded with `pnpm seed:content`. The `seed:demo` script creates synthetic users and records; the hosted demo is intended to remain synthetic-data-only.

Urgent concern functions live in `supabase/functions/notify-urgent/` and `supabase/functions/escalate-urgent/`. Provider-backed external SMS delivery is not ready until a provider is selected, configured, implemented, and verified. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Tests and quality checks

The repository includes unit tests for the planner and offline outbox, style checks, database RLS tests, and a Playwright test suite. To run the available checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:rls
pnpm test:e2e
```

`pnpm test:rls` runs against the local stack from `supabase start`. It creates its own villages and test users, signs in as each role, and fails if the database is unreachable. It needs the local keys in the environment:

```bash
eval "$(supabase status -o env | grep -E '^[A-Z_]+=')"
SUPABASE_URL="$API_URL" SUPABASE_ANON_KEY="$ANON_KEY" SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" pnpm test:rls
```

The end-to-end suite needs browser dependencies (`pnpm --filter web exec playwright install chromium`). These commands are provided as developer workflows; a passing local check is not a substitute for a security review before handling real data.

## Deployment overview

The current public deployment is a Vercel-hosted synthetic demo connected to a Supabase Cloud project in Mumbai (`ap-south-1`), with demo mode enabled. Deployment notes also include Netlify and Cloudflare Pages configuration. The static frontend build is `web/dist`; set the public Supabase URL, anonymous key, and the intended `VITE_DEMO_MODE` value in the hosting environment.

Before a pilot:

1. Complete the human review and operational setup in [`docs/HUMAN_TODO.md`](docs/HUMAN_TODO.md).
2. Provision a separate Supabase project for the pilot; do not repurpose the demo project.
3. Configure authentication redirects, secrets, backups, and the required Edge Function/webhook setup as documented in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
4. Use `VITE_DEMO_MODE=false` for the reviewed pilot and seed only approved curriculum.
5. Verify safeguarding escalation end to end with the actual designated leads and configured provider before relying on it.

The demo is not pilot-ready merely because the app builds or the site is reachable. No real family data should be entered until the review gates are complete.

## Known limitations and human decisions

- Native Marathi review of consent, safeguarding, and learning content is still required; Hindi resources exist but need review before operational use.
- Lesson content needs review and approval by an educator before real delivery.
- Safeguarding leads and backups must be named for each village.
- External SMS/WhatsApp provider selection and integration remain unresolved; current notifications are log-only.
- Legal review, data retention decisions, and a backup restore drill remain open.
- Partner/referral workflows, digital cross-area transfer, duplicate matching, public certificate verification, maps, and broader dashboards are outside the Lite core scope or require separate review.

The complete and current action list is [`docs/HUMAN_TODO.md`](docs/HUMAN_TODO.md).

## Further documentation

- [Build guide and product requirements](AGENTS.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Security model](docs/SECURITY.md)
- [Safeguarding guidance](docs/SAFEGUARDING.md)
- [Data dictionary](docs/DATA_DICTIONARY.md)
- [Human review and launch checklist](docs/HUMAN_TODO.md)

## License and use

No license file is currently included in this repository. Confirm the intended license and content reuse terms with the project maintainers before redistributing or deploying it.
