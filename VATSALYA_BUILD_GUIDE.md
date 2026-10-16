# VATSALYA Lite: Build and Deploy Guide for the Coding Agent

> Save this file at the repo root as `AGENTS.md` (or `CLAUDE.md`) so the coding agent reads it first. It is the single source of truth. Follow it in order. If something here conflicts with your habits, this file wins.

---

## 0. How to use this guide

1. Read sections 1 to 4 fully before writing code.
2. Execute the phases in section 14 in order. Each phase has tasks and an **exit check**. Do not start the next phase until the exit check passes.
3. Commit at the end of every phase with the message `phase N: <name>`.
4. When something needs a human (Marathi review, legal review, SMS provider keys, names of safeguarding leads), leave a `TODO(human): ...` comment, list it in `docs/HUMAN_TODO.md`, and continue with a safe placeholder.
5. Do not add features that are not in this guide. Do not add fields to child records that are not in the schema.
6. Never invent data. Demo data is synthetic and visibly labelled `DEMO DATA`.

---

## 1. Product in one page

**VATSALYA** (Sanskrit for parental love) is a volunteer-led platform that helps migrant and underserved children in Maharashtra keep learning when their families move.

**VATSALYA Lite** is the build target for a solo builder with little time. It delivers one loop and does it well:

> Consent -> add child (minimum data) -> baseline level -> **today's teaching plan** -> teach -> 30-second log -> coordinator sees progress -> child's **learning passport**

### Why this loop

- A volunteer should never arrive and wonder "what do I teach today?". The plan is ready before they arrive and works offline.
- Teaching, attendance and progress are what NGOs and funders care about.
- A child's learning level can travel with them as a printable passport, even when no digital transfer is possible.

### What is explicitly out of scope (design only, do not build)

Partner/NGO portal and referrals, digital record transfer between areas, duplicate matching, district/state dashboards, official dataset imports (UDISE+, Anganwadi), volunteer certificates with public verification, audio consent, maps, MFA for all privileged roles, Hindi and other languages beyond Marathi and English (the i18n layer must make adding them easy).

### Users and roles (exactly three)

| Role | Can do | Cannot do |
|---|---|---|
| `volunteer` | See own villages' children and groups, capture consent, add children, run baseline, view and teach today's plan, log sessions, raise urgent concerns | See other villages, see other volunteers' urgent concerns, edit lessons |
| `coordinator` | Everything a volunteer can within their villages, plus approve volunteers, manage groups, review attendance and progress, swap lessons in a plan; may hold the `safeguarding_lead` flag to see and manage urgent concerns | See villages they are not assigned to; see urgent concerns unless safeguarding lead |
| `admin` | Manage users, roles, villages, lesson library | See child records (no routine access) |

A user has one role. Volunteer signup creates a `pending` account. Only coordinators or admins can activate it, and activation requires `conduct_signed_at` and `orientation_done_at` to be set.

---

## 2. Non-negotiable rules

These are product-critical. Failing any of them is a bug that blocks release.

1. **Consent before data.** A child row cannot exist without a valid, non-withdrawn consent row. Enforce in the database (trigger), not only in the UI.
2. **Minimum child data.** Only: first name or alias, birth year, home language, village, group. Never collect or store Aadhaar, caste, religion, precise GPS, photographs, or phone numbers of children. Guardian phone is not collected in Lite.
3. **Area scoping in the database.** All access control is Row Level Security. The frontend hides things for usability; the database enforces. A volunteer must get zero rows for any other village even if they guess an ID.
4. **Urgent concerns are never gated.** The Urgent Concern button is on every volunteer screen. It always shows `Call 1098` and `Call 112` first, even when offline.
5. **The app is never the only safety channel.** Offline, provide a prefilled `sms:` link to the safeguarding lead containing only the category and village code, never any child name.
6. **No sensitive data in logs, URLs, QR codes, analytics or error messages.**
7. **Server wins on identity.** Role, status and village scope come from the database, never from client-supplied values or JWT metadata that users can edit.
8. **Idempotent writes.** Every record created offline has a client-generated UUID used as the primary key, so retries are upserts and never duplicate.
9. **Drafts are never lost.** An expired session or failed sync never deletes local drafts.
10. **Honest UI.** Do not show a button for something that does not work. Unbuilt features are either absent or labelled "Planned".

---

## 3. End-to-end workflow

```mermaid
flowchart TD
    A[Public homepage] --> B[Login or Apply]
    B --> C{Volunteer approved and active?}
    C -->|No| D[Pending screen]
    C -->|Yes| E[Volunteer Home: Today]
    E --> F[Add child: Step 0 Consent]
    F --> G[Child basics: minimum fields]
    G --> H[Baseline check: reading and maths level]
    H --> I[Group assigned]
    E --> J[Today's plan ready]
    J --> K[Teach mode: step by step, offline]
    K --> L[Quick log: attendance and 3-tap progress]
    L --> M{Online?}
    M -->|No| N[Local outbox]
    N --> O[Sync on reconnect]
    M -->|Yes| P[Supabase upsert]
    O --> P
    P --> Q[Next day's plan generated from the log]
    P --> R[Coordinator dashboard: attendance and progress]
    E -.-> U[Urgent concern button on every screen]
    U --> V[Call 1098 or 112 guidance]
    V --> W[Concern record plus alert to safeguarding lead]
    W --> X[Acknowledge, act, close, audited]
    G --> Y[Learning passport printable]
```

---

## 4. Tech stack (fixed, do not substitute)

| Layer | Choice |
|---|---|
| Language | TypeScript everywhere (frontend, edge functions, scripts) |
| Package manager | pnpm, Node 20 LTS |
| Frontend | React 18, Vite, React Router 6 |
| Styling | Tailwind CSS 3 plus CSS variables from the design tokens (section 11) |
| Forms and validation | react-hook-form with zod |
| Server state | TanStack Query |
| Backend | Supabase: PostgreSQL, Auth, Row Level Security, Edge Functions (Deno) |
| Offline | Dexie (IndexedDB), a hand-written outbox, WebCrypto AES-GCM for local encryption |
| PWA | vite-plugin-pwa (Workbox), app shell only |
| i18n | i18next and react-i18next, languages `en` and `mr`, fallback `en` |
| Icons | lucide-react (2 px stroke), always paired with a text label in navigation and status |
| Fonts | `@fontsource` packages, self-hosted: Poppins 500/600/700, Noto Sans 400/500/700, Noto Sans Devanagari 400/500/700, Kalam 400 |
| QR | `qrcode` (generates an image from the random case code only) |
| Tests | Vitest (unit, RLS tests), Playwright (one happy-path end-to-end test) |
| Hosting | Supabase cloud project in an India region (verify Mumbai `ap-south-1` is available on your plan; if not, record the region in `docs/DEPLOYMENT.md` and flag as `TODO(human)`); static frontend on Cloudflare Pages (Vercel or Netlify are acceptable alternatives) |
| CI | GitHub Actions |

**Known trade-off to document in `docs/SECURITY.md`:** `supabase-js` keeps the session in `localStorage`. Mitigations: strict Content-Security-Policy, no third-party scripts, short JWT expiry, logout clears all local data.

---

## 5. Repository layout

```text
vatsalya/
├── AGENTS.md                       # this file
├── README.md                       # how to run, deploy, demo
├── .env.example
├── .github/workflows/ci.yml
├── docs/
│   ├── HUMAN_TODO.md
│   ├── SECURITY.md
│   ├── SAFEGUARDING.md             # urgent flow, contacts, legal duty summary
│   ├── DEPLOYMENT.md
│   ├── DATA_DICTIONARY.md          # every column with classification
│   └── design/homepage.png         # the approved homepage mockup (add manually)
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 0001_schema.sql
│   │   ├── 0002_functions_triggers.sql
│   │   ├── 0003_rls.sql
│   │   └── 0004_views.sql
│   ├── functions/
│   │   ├── notify-urgent/index.ts
│   │   └── escalate-urgent/index.ts
│   ├── seed.sql                    # villages only (synthetic)
│   ├── content/
│   │   ├── skills.json
│   │   └── lessons/*.json          # one file per lesson card
│   └── tests/rls.test.ts
├── scripts/
│   ├── seed-content.ts             # loads skills and lessons into the DB
│   └── seed-demo.ts                # creates synthetic users, group, children
└── web/
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── public/
    │   ├── _headers                # CSP and security headers (Cloudflare Pages)
    │   ├── _redirects              # SPA fallback
    │   └── icons/                  # 32, 180, 192, 512, maskable 512
    └── src/
        ├── main.tsx
        ├── app/                    # router, providers, guards, session lock
        ├── styles/                 # tokens.css, global.css
        ├── components/
        │   ├── layout/             # PublicNavbar, AppShell, BottomNav, Sidebar
        │   ├── ui/                 # Button, Card, Input, Select, Badge, Stepper, Modal, Toast
        │   └── feedback/           # OfflineBanner, SyncStatus, EmptyState, ErrorState, Loading
        ├── features/
        │   ├── auth/
        │   ├── consent/
        │   ├── children/
        │   ├── planner/            # generatePlan, TodayCard, PlanOverview, TeachMode
        │   ├── sessions/           # QuickLog
        │   ├── urgent/
        │   ├── coordinator/
        │   └── passport/
        ├── lib/
        │   ├── supabase.ts
        │   ├── db.ts               # Dexie schema
        │   ├── secureStore.ts      # WebCrypto helpers
        │   ├── outbox.ts           # queue and sync
        │   ├── planner/            # pure functions and tests
        │   └── i18n.ts
        ├── locales/
        │   ├── en.json
        │   └── mr.json
        └── pages/                  # route components
```

---

## 6. Local setup

Prerequisites: Node 20, pnpm, Docker (for local Supabase), Supabase CLI, Git.

```bash
pnpm install
supabase start                         # local Postgres, Auth, Studio
supabase db reset                      # applies migrations and seed.sql
pnpm tsx scripts/seed-content.ts       # skills and lessons
pnpm tsx scripts/seed-demo.ts          # synthetic demo users and data
pnpm --filter web dev
```

`.env.example` (copy to `web/.env.local` and `.env`):

```bash
# web (public, safe to expose)
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=your-local-anon-key
VITE_DEMO_MODE=true                    # shows the DEMO DATA ribbon and enables draft lessons

# server-side only (never commit, never prefix with VITE_)
SUPABASE_SERVICE_ROLE_KEY=your-local-service-key
SUPABASE_URL=http://127.0.0.1:54321
SMS_PROVIDER_API_KEY=                  # leave blank to run in log-only mode
SMS_PROVIDER_SENDER=
DEMO_USER_PASSWORD=change-me-locally
```

Rules: `.env*` files are git-ignored except `.env.example`. The service role key is used only by scripts and Edge Functions.

First admin (bootstrap): create a user in Supabase Auth, then in the SQL editor run `update profiles set role='admin', status='active' where id='<uuid>';`. There are no default credentials anywhere.

---
## 7. Database (Supabase PostgreSQL)

Create these four migration files exactly. Use UUID keys, UTC timestamps, foreign keys and indexes. Every table has Row Level Security enabled.

### 7.1 `0001_schema.sql`

```sql
create extension if not exists pgcrypto;

create type user_role as enum ('volunteer', 'coordinator', 'admin');
create type account_status as enum ('pending', 'active', 'disabled');
create type consent_method as enum ('spoken', 'written', 'thumbprint');
create type verification_state as enum ('verified', 'reported', 'unverified', 'unknown');
create type progress_status as enum ('not_yet', 'practising', 'got_it');  -- UI: Needs help / Practising / Got it
create type plan_status as enum ('ready', 'taught', 'skipped');
create type concern_status as enum ('open', 'acknowledged', 'action_taken', 'closed', 'escalated');
create type subject_t as enum ('reading', 'maths');

create table villages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  block text,
  district text,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role user_role not null default 'volunteer',
  status account_status not null default 'pending',
  safeguarding_lead boolean not null default false,
  conduct_signed_at timestamptz,
  orientation_done_at timestamptz,
  created_at timestamptz not null default now()
);

create table volunteer_villages (
  profile_id uuid not null references profiles(id) on delete cascade,
  village_id uuid not null references villages(id) on delete cascade,
  primary key (profile_id, village_id)
);

create table consents (
  id uuid primary key,                           -- client-generated
  village_id uuid not null references villages(id),
  given_by text not null check (given_by in ('parent', 'guardian', 'caregiver')),
  given_by_name text,
  method consent_method not null,
  witness_name text,                             -- required when method = 'thumbprint'
  language text not null check (language in ('mr', 'en', 'hi')),
  text_version text not null,                    -- e.g. 'v1'
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  created_by uuid not null default auth.uid() references profiles(id),
  constraint witness_for_thumbprint check (method <> 'thumbprint' or witness_name is not null)
);

create table households (
  id uuid primary key,
  village_id uuid not null references villages(id),
  consent_id uuid not null references consents(id),
  created_by uuid not null default auth.uid() references profiles(id),
  created_at timestamptz not null default now()
);

create table groups (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references villages(id),
  name text not null,
  volunteer_id uuid references profiles(id),
  session_minutes int not null default 60 check (session_minutes in (30, 45, 60)),
  teaching_days int[] not null default '{1,2,3,4,5}',   -- 1 = Monday ... 7 = Sunday
  materials text not null default 'none' check (materials in ('none', 'slate', 'cards')),
  language text not null default 'mr' check (language in ('mr', 'en', 'hi')),
  created_at timestamptz not null default now()
);

create table children (
  id uuid primary key,
  household_id uuid not null references households(id),
  village_id uuid not null references villages(id),
  consent_id uuid not null references consents(id),
  first_name text not null,                      -- first name or alias only
  birth_year int check (birth_year between 2005 and 2030),
  home_language text,
  group_id uuid references groups(id),
  status text not null default 'active' check (status in ('active', 'moved', 'withdrawn')),
  case_code text not null unique default upper(encode(gen_random_bytes(5), 'hex')),  -- random, non-derivable
  created_by uuid not null default auth.uid() references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version int not null default 1
);
create index on children (village_id);
create index on children (group_id);

create table migration_events (
  id uuid primary key,
  village_id uuid not null references villages(id),
  household_id uuid not null references households(id),
  child_id uuid references children(id),
  origin text,
  destination text,
  period_text text,                              -- approximate, free text, may be 'Unknown'
  reason text,
  verification verification_state not null default 'reported',
  recorded_by uuid not null default auth.uid() references profiles(id),
  created_at timestamptz not null default now()
);

create table skills (
  id text primary key,                           -- e.g. 'M1-02'
  subject subject_t not null,
  level int not null check (level between 0 and 3),
  position int not null,
  name_en text not null,
  name_mr text,
  name_hi text
);

create table lessons (
  id text primary key,                           -- e.g. 'M1-02-A'
  kind text not null check (kind in ('welcome', 'warmup', 'skill', 'practice', 'wrapup')),
  skill_id text references skills(id),           -- null for non-skill kinds
  variant text not null default 'A' check (variant in ('A', 'B')),
  duration_min int not null,
  materials_level text not null default 'none' check (materials_level in ('none', 'slate', 'cards')),
  status text not null default 'draft' check (status in ('draft', 'approved')),
  reviewed_by text,
  content jsonb not null,                        -- shape defined in section 8.5
  created_at timestamptz not null default now()
);
create index on lessons (skill_id);

create table assessments (
  id uuid primary key,
  child_id uuid not null references children(id),
  subject subject_t not null,
  level int not null check (level between 0 and 3),
  kind text not null default 'baseline' check (kind in ('baseline', 'recheck')),
  assessed_by uuid not null default auth.uid() references profiles(id),
  assessed_at timestamptz not null default now()
);

create table session_plans (
  id uuid primary key,
  group_id uuid not null references groups(id),
  plan_date date not null,
  items jsonb not null,                          -- ordered blocks, see section 8.4
  notes jsonb not null default '{}',
  status plan_status not null default 'ready',
  created_at timestamptz not null default now(),
  unique (group_id, plan_date)
);

create table sessions (
  id uuid primary key,                           -- client-generated
  plan_id uuid references session_plans(id),
  group_id uuid not null references groups(id),
  volunteer_id uuid not null default auth.uid() references profiles(id),
  started_at timestamptz not null,
  ended_at timestamptz,
  mood smallint check (mood between 1 and 3),    -- 1 sad, 2 neutral, 3 happy
  note text,
  created_at timestamptz not null default now()
);

create table attendance (
  session_id uuid not null references sessions(id) on delete cascade,
  child_id uuid not null references children(id),
  present boolean not null,
  primary key (session_id, child_id)
);

create table child_skill_progress (
  id uuid primary key,
  child_id uuid not null references children(id),
  skill_id text not null references skills(id),
  status progress_status not null,
  session_id uuid references sessions(id),
  recorded_by uuid not null default auth.uid() references profiles(id),
  recorded_at timestamptz not null default now()
);
create index on child_skill_progress (child_id, skill_id, recorded_at desc);

create table urgent_concerns (
  id uuid primary key,                           -- client-generated
  village_id uuid not null references villages(id),
  category text not null check (category in ('danger', 'abuse_disclosure', 'medical', 'hazardous_labour', 'missing_child', 'other')),
  description text not null,                    -- minimal, no names required
  family_contact_hint text,
  raised_by uuid not null default auth.uid() references profiles(id),
  status concern_status not null default 'open',
  acknowledged_by uuid references profiles(id),
  acknowledged_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  due_at timestamptz not null default (now() + interval '1 hour')
);

create table urgent_events (
  id uuid primary key default gen_random_uuid(),
  concern_id uuid not null references urgent_concerns(id) on delete cascade,
  actor uuid references profiles(id),            -- null for system events
  action text not null check (action in ('raised', 'alert_sent', 'acknowledged', 'action_taken', 'escalated', 'closed')),
  note text,
  created_at timestamptz not null default now()
);

create table audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}',              -- never put personal data here
  created_at timestamptz not null default now()
);
```

### 7.2 `0002_functions_triggers.sql`

```sql
-- Helper functions. SECURITY DEFINER with a fixed search_path so RLS policies can call them safely.
create or replace function app_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and status = 'active'
$$;

create or replace function is_safeguarding_lead() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select safeguarding_lead from profiles
                   where id = auth.uid() and status = 'active'), false)
$$;

create or replace function in_village(v uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from volunteer_villages vv
    join profiles p on p.id = vv.profile_id
    where vv.profile_id = auth.uid() and vv.village_id = v and p.status = 'active'
  )
$$;

create or replace function child_in_scope(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from children ch where ch.id = c and in_village(ch.village_id))
$$;

create or replace function group_in_scope(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from groups gr where gr.id = g and in_village(gr.village_id))
$$;

-- New auth user -> pending volunteer profile. Role is NEVER taken from client metadata.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.raw_user_meta_data->>'phone');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function handle_new_user();

-- Protect sensitive profile columns.
create or replace function protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
declare r user_role := app_role();
begin
  if auth.uid() is null then return new; end if;        -- service role / SQL editor
  if (new.role is distinct from old.role or new.safeguarding_lead is distinct from old.safeguarding_lead)
     and r is distinct from 'admin' then
    raise exception 'Only an admin can change role or safeguarding lead';
  end if;
  if (new.status is distinct from old.status
      or new.conduct_signed_at is distinct from old.conduct_signed_at
      or new.orientation_done_at is distinct from old.orientation_done_at)
     and r not in ('coordinator', 'admin') then
    raise exception 'Only a coordinator or admin can change status or vetting';
  end if;
  if new.status = 'active' and new.role = 'volunteer'
     and (new.conduct_signed_at is null or new.orientation_done_at is null) then
    raise exception 'Volunteer cannot be activated before code of conduct and safeguarding orientation are recorded';
  end if;
  return new;
end $$;

create trigger profiles_protect before update on profiles
for each row execute function protect_profile();

-- A child can only be created with a valid, non-withdrawn consent from the same village.
create or replace function enforce_consent_on_child() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from consents c
    where c.id = new.consent_id and c.withdrawn_at is null and c.village_id = new.village_id
  ) then
    raise exception 'A valid, non-withdrawn consent from this village is required before saving child data';
  end if;
  return new;
end $$;

create trigger children_require_consent before insert on children
for each row execute function enforce_consent_on_child();

create or replace function touch_child() returns trigger language plpgsql as $$
begin new.updated_at = now(); new.version = old.version + 1; return new; end $$;
create trigger children_touch before update on children
for each row execute function touch_child();

-- Withdraw consent: hides the family's children and blanks personal fields.
create or replace function withdraw_consent(p_consent uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  select village_id into v from consents where id = p_consent;
  if v is null or not in_village(v) or app_role() not in ('volunteer', 'coordinator') then
    raise exception 'Not allowed';
  end if;
  update consents set withdrawn_at = now() where id = p_consent and withdrawn_at is null;
  update children set status = 'withdrawn', first_name = 'Withdrawn', birth_year = null, home_language = null, group_id = null
   where consent_id = p_consent;
  insert into audit_log (actor, action, entity, entity_id) values (auth.uid(), 'consent_withdrawn', 'consents', p_consent::text);
end $$;

-- Urgent concern workflow. Only the safeguarding lead can move a concern forward.
create or replace function update_concern(p_id uuid, p_action text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_safeguarding_lead() then raise exception 'Not allowed'; end if;
  if p_action not in ('acknowledged', 'action_taken', 'closed', 'escalated') then raise exception 'Bad action'; end if;
  update urgent_concerns set
    status = p_action::concern_status,
    acknowledged_by = case when p_action = 'acknowledged' then auth.uid() else acknowledged_by end,
    acknowledged_at = case when p_action = 'acknowledged' then now() else acknowledged_at end,
    closed_at = case when p_action = 'closed' then now() else closed_at end
  where id = p_id;
  insert into urgent_events (concern_id, actor, action, note) values (p_id, auth.uid(), p_action, p_note);
  insert into audit_log (actor, action, entity, entity_id) values (auth.uid(), 'concern_' || p_action, 'urgent_concerns', p_id::text);
end $$;

-- Record a 'raised' event automatically when a concern is inserted.
create or replace function concern_raised() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into urgent_events (concern_id, actor, action) values (new.id, new.raised_by, 'raised');
  insert into audit_log (actor, action, entity, entity_id) values (new.raised_by, 'concern_raised', 'urgent_concerns', new.id::text);
  return new;
end $$;
create trigger urgent_after_insert after insert on urgent_concerns
for each row execute function concern_raised();

-- Audit selected tables. Store ids only, never personal data.
create or replace function audit_generic() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (actor, action, entity, entity_id)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce(new.id::text, old.id::text));
  return coalesce(new, old);
end $$;

create trigger audit_consents after insert or update on consents for each row execute function audit_generic();
create trigger audit_children after insert or update on children for each row execute function audit_generic();
create trigger audit_profiles after update on profiles for each row execute function audit_generic();
create trigger audit_groups after insert or update on groups for each row execute function audit_generic();

-- Audit log is insert-only for application roles.
revoke update, delete, truncate on audit_log from anon, authenticated;
-- migration_events are append-only.
revoke update, delete, truncate on migration_events from anon, authenticated;
```

### 7.3 `0003_rls.sql`

```sql
alter table villages enable row level security;
alter table profiles enable row level security;
alter table volunteer_villages enable row level security;
alter table consents enable row level security;
alter table households enable row level security;
alter table groups enable row level security;
alter table children enable row level security;
alter table migration_events enable row level security;
alter table skills enable row level security;
alter table lessons enable row level security;
alter table assessments enable row level security;
alter table session_plans enable row level security;
alter table sessions enable row level security;
alter table attendance enable row level security;
alter table child_skill_progress enable row level security;
alter table urgent_concerns enable row level security;
alter table urgent_events enable row level security;
alter table audit_log enable row level security;

-- villages: any active user reads; admin writes
create policy villages_read on villages for select using (app_role() is not null);
create policy villages_admin on villages for all using (app_role() = 'admin') with check (app_role() = 'admin');

-- profiles
create policy profiles_self_read on profiles for select using (id = auth.uid());
create policy profiles_staff_read on profiles for select using (app_role() in ('coordinator', 'admin'));
create policy profiles_self_update on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_staff_update on profiles for update using (app_role() in ('coordinator', 'admin'));

-- volunteer_villages (assignments)
create policy vv_read on volunteer_villages for select
  using (profile_id = auth.uid() or app_role() in ('coordinator', 'admin'));
create policy vv_write on volunteer_villages for all
  using (app_role() in ('coordinator', 'admin')) with check (app_role() in ('coordinator', 'admin'));

-- consents, households, children, migration_events: volunteer or coordinator inside assigned village
create policy consents_rw on consents for select using (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy consents_ins on consents for insert with check (app_role() in ('volunteer', 'coordinator') and in_village(village_id) and created_by = auth.uid());

create policy households_rw on households for select using (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy households_ins on households for insert with check (app_role() in ('volunteer', 'coordinator') and in_village(village_id));

create policy children_read on children for select using (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy children_ins on children for insert with check (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy children_upd on children for update using (app_role() in ('volunteer', 'coordinator') and in_village(village_id))
  with check (in_village(village_id));

create policy mig_read on migration_events for select using (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy mig_ins on migration_events for insert with check (app_role() in ('volunteer', 'coordinator') and in_village(village_id));

-- groups
create policy groups_read on groups for select using (app_role() in ('volunteer', 'coordinator') and in_village(village_id));
create policy groups_write on groups for all using (app_role() = 'coordinator' and in_village(village_id))
  with check (app_role() = 'coordinator' and in_village(village_id));

-- skills and lessons: everyone active reads (drafts only for staff); admin/coordinator write
create policy skills_read on skills for select using (app_role() is not null);
create policy skills_write on skills for all using (app_role() in ('admin', 'coordinator')) with check (app_role() in ('admin', 'coordinator'));
create policy lessons_read on lessons for select using (app_role() is not null and (status = 'approved' or app_role() in ('admin', 'coordinator')));
create policy lessons_write on lessons for all using (app_role() in ('admin', 'coordinator')) with check (app_role() in ('admin', 'coordinator'));

-- child-scoped learning data
create policy assess_read on assessments for select using (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy assess_ins on assessments for insert with check (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy progress_read on child_skill_progress for select using (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy progress_ins on child_skill_progress for insert with check (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy attendance_read on attendance for select using (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy attendance_write on attendance for insert with check (child_in_scope(child_id) and app_role() in ('volunteer', 'coordinator'));
create policy attendance_upd on attendance for update using (child_in_scope(child_id)) with check (child_in_scope(child_id));

-- group-scoped plans and sessions
create policy plans_read on session_plans for select using (group_in_scope(group_id) and app_role() in ('volunteer', 'coordinator'));
create policy plans_write on session_plans for insert with check (group_in_scope(group_id) and app_role() in ('volunteer', 'coordinator'));
create policy plans_upd on session_plans for update using (group_in_scope(group_id)) with check (group_in_scope(group_id));
create policy sessions_read on sessions for select using (group_in_scope(group_id) and app_role() in ('volunteer', 'coordinator'));
create policy sessions_ins on sessions for insert with check (group_in_scope(group_id) and volunteer_id = auth.uid() and app_role() in ('volunteer', 'coordinator'));
create policy sessions_upd on sessions for update using (volunteer_id = auth.uid() and group_in_scope(group_id)) with check (volunteer_id = auth.uid());

-- urgent concerns: raiser sees own record; safeguarding lead sees all; only lead updates (through RPC)
create policy concerns_ins on urgent_concerns for insert
  with check (app_role() in ('volunteer', 'coordinator') and in_village(village_id) and raised_by = auth.uid());
create policy concerns_read on urgent_concerns for select using (raised_by = auth.uid() or is_safeguarding_lead());
create policy concern_events_read on urgent_events for select
  using (is_safeguarding_lead() or exists (select 1 from urgent_concerns c where c.id = concern_id and c.raised_by = auth.uid()));

-- audit log: admin reads; writes only via triggers
create policy audit_admin_read on audit_log for select using (app_role() = 'admin');
```

### 7.4 `0004_views.sql`

```sql
-- security_invoker makes the view obey the caller's RLS.
create view child_skill_latest with (security_invoker = true) as
select distinct on (child_id, skill_id) child_id, skill_id, status, recorded_at, session_id
from child_skill_progress
order by child_id, skill_id, recorded_at desc;

create view group_stats with (security_invoker = true) as
select g.id as group_id, g.name, g.village_id, g.volunteer_id,
  count(distinct s.id) filter (where s.ended_at is not null and s.started_at > now() - interval '28 days') as sessions_28d,
  max(s.started_at) as last_session_at,
  coalesce(round(100.0 * avg(case when a.present then 1 else 0 end)
    filter (where s.started_at > now() - interval '28 days')), 0) as attendance_pct_28d
from groups g
left join sessions s on s.group_id = g.id
left join attendance a on a.session_id = s.id
group by g.id;

create view volunteer_hours with (security_invoker = true) as
select volunteer_id,
  round(sum(extract(epoch from (ended_at - started_at))) / 3600.0, 1) as hours,
  count(*) as sessions
from sessions where ended_at is not null
group by volunteer_id;
```

`seed.sql`: insert 2 to 3 synthetic villages named `Demo Village A`, `Demo Village B`, `Demo Village C` with block and district marked `Demo`. Real pilot villages are added later by an admin through the UI.

**Data dictionary.** Create `docs/DATA_DICTIONARY.md` listing every column with a class: Public, Internal, Sensitive (child first name, birth year, home language, guardian name), Restricted (urgent concern text, consent evidence). Do not add columns without adding them here.

---
## 8. Daily Teaching Plan (the core feature)

### 8.1 Concept

Volunteers are students and community members, not trained teachers. Children in one group are at different levels, sessions are short, materials are scarce and attendance is irregular. The app must make "what do I teach today?" a solved problem.

Building blocks:

1. **Level ladder.** A small ordered set of foundational skills in Reading and Maths. Children are grouped by what they can do, not by age.
2. **Lesson cards.** Each card is a 10 to 15 minute activity with scripted lines, zero-cost materials and a quick check.
3. **Session template.** A fixed rhythm so every day feels familiar.
4. **Plan generator.** A pure, rule-based function (no AI, no network) that builds the next plan from the last log.
5. **Teach mode.** One step on screen at a time, large text, a timer, one tap to advance. Works offline.
6. **Quick log.** Attendance plus three-tap progress per child, under one minute.
7. **Learning passport.** A printable one-page record of the child's levels and mastered skills.

### 8.2 Level ladder (seed into `skills`)

| Subject | L0 | L1 | L2 | L3 |
|---|---|---|---|---|
| Reading (home language, Marathi first) | Sounds and letters | Simple words | Short sentences | Short story |
| Maths | Numbers 1 to 9 | Numbers 10 to 99 | Add and subtract | Multiply and divide |

Seed these 16 starter skills (4 each for R0, R1, M0, M1). `supabase/content/skills.json`:

| id | subject | level | pos | name_en |
|---|---|---|---|---|
| R0-01 | reading | 0 | 1 | Listen to sounds and rhymes |
| R0-02 | reading | 0 | 2 | Recognise the first 10 letters |
| R0-03 | reading | 0 | 3 | Recognise the remaining letters |
| R0-04 | reading | 0 | 4 | Match letters to first sounds of picture words |
| R1-01 | reading | 1 | 1 | Read two-letter words |
| R1-02 | reading | 1 | 2 | Read three-letter words |
| R1-03 | reading | 1 | 3 | Read familiar words from signs and names |
| R1-04 | reading | 1 | 4 | Write own name and five words |
| M0-01 | maths | 0 | 1 | Count objects up to 5 |
| M0-02 | maths | 0 | 2 | Count to 9 and recognise numerals 1 to 9 |
| M0-03 | maths | 0 | 3 | Compare: more, less, same |
| M0-04 | maths | 0 | 4 | One more, one less; order 1 to 9 |
| M1-01 | maths | 1 | 1 | Count to 30 and read numbers 10 to 30 |
| M1-02 | maths | 1 | 2 | Tens and ones |
| M1-03 | maths | 1 | 3 | Read and write numbers up to 99 |
| M1-04 | maths | 1 | 4 | Compare and order two-digit numbers |

`name_mr` and `name_hi` start as `null`. The UI falls back to English. Mark in `docs/HUMAN_TODO.md` that a native Marathi speaker or teacher must review all Marathi strings.

**Baseline check (5 minutes per child).** The volunteer shows the child a ladder of prompts (a letter card, a word, a sentence, a short story for reading; numbers 1 to 9, 10 to 99, a subtraction, a division for maths) and taps the highest level the child can do easily. Store one `assessments` row per subject with `kind = 'baseline'`. The child's level in a subject means "mastered all skills below this level". Re-check every 4 weeks (the app shows a prompt; do not auto-change levels).

Write all prompts yourself. Do not copy published assessment sheets or worksheets.

### 8.3 Session template

| Block | 60 min | 45 min | 30 min |
|---|---|---|---|
| Welcome, song, attendance | 5 | 5 | 3 |
| Warm-up game | 10 | 5 | none |
| Reading block | 15 | 12 | alternates with maths: one 24-minute subject block |
| Maths block | 15 | 12 | (reading on even days, maths on odd days) |
| Pair practice or play | 10 | 8 | none |
| Wrap-up: "one thing I learned", quick check, hint for next time | 5 | 3 | 3 |

This 30-minute rule supersedes any earlier table that showed both subjects in 30 minutes.

Weekly rhythm: Monday to Thursday teach a new or continuing skill. Friday (`dayOfWeek = 5`) is **review mode**: reading and maths blocks revisit the skill with the highest share of `practising`. Saturday is not generated in Lite.

### 8.4 Plan generator

Location: `web/src/lib/planner/`. It is a pure function with no network or database calls so it works offline and is easy to test. The app calls it online or offline, then upserts the result into `session_plans` using the outbox (unique on `group_id, plan_date`, so repeated calls are idempotent).

`types.ts`:

```ts
export type Subject = 'reading' | 'maths';
export type ProgressStatus = 'not_yet' | 'practising' | 'got_it'; // UI labels: Needs help / Practising / Got it
export type MaterialsLevel = 'none' | 'slate' | 'cards';
export type BlockType = 'welcome' | 'warmup' | 'reading' | 'maths' | 'practice' | 'wrapup';

export interface Skill { id: string; subject: Subject; level: number; position: number }

export interface Lesson {
  id: string;
  kind: 'welcome' | 'warmup' | 'skill' | 'practice' | 'wrapup';
  skill_id: string | null;
  variant: 'A' | 'B';
  duration_min: number;
  materials_level: MaterialsLevel;
  status: 'draft' | 'approved';
  content: LessonContent;
}

export interface ChildState {
  childId: string;
  presentLast: boolean | null;            // null if no previous session
  level: Record<Subject, number>;         // from latest baseline or recheck
  progress: Record<string, ProgressStatus>; // skillId -> latest status
}

export interface LastSession {
  taughtBySubject: Partial<Record<Subject, { skillId: string; variant: 'A' | 'B' }>>;
  helpRate: Record<string, number>;       // skillId -> share of recorded children marked not_yet (0..1)
}

export interface PlanInput {
  planDate: string;                       // 'YYYY-MM-DD'
  dayOfWeek: number;                      // 1 Mon ... 7 Sun
  group: { sessionMinutes: 30 | 45 | 60; materials: MaterialsLevel };
  children: ChildState[];                 // active children in the group
  skills: Skill[];
  lessons: Lesson[];
  lastSession?: LastSession;
  allowDraftLessons?: boolean;            // true when VITE_DEMO_MODE
}

export interface PlanItem {
  block: BlockType;
  minutes: number;
  lessonId: string | null;                // null = no lesson written for this skill yet
  skillId?: string;
  secondary?: { skillId: string; lessonId: string | null; childIds: string[] }; // sub-group self-work
  note?: string;
}

export interface PlanOutput {
  items: PlanItem[];
  notes: {
    mode: 'normal' | 'review';
    catchUpChildIds: string[];            // absent last time
    missingLessonSkillIds: string[];
    repeated: Subject[];                  // subjects repeated because many needed help
  };
}
```

`generatePlan.ts`:

```ts
import type { BlockType, ChildState, Lesson, MaterialsLevel, PlanInput, PlanItem, PlanOutput, Skill, Subject } from './types';

const RANK: Record<MaterialsLevel, number> = { none: 0, slate: 1, cards: 2 };
const GOT_IT_TARGET = 0.7;       // advance when at least 70% have mastered the skill
const HELP_REPEAT_THRESHOLD = 0.5; // repeat with variant B when more than 50% needed help

export function dayIndex(planDate: string): number {
  const [y, m, d] = planDate.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function templateFor(minutes: 30 | 45 | 60, idx: number): Array<[BlockType, number]> {
  if (minutes === 60) return [['welcome', 5], ['warmup', 10], ['reading', 15], ['maths', 15], ['practice', 10], ['wrapup', 5]];
  if (minutes === 45) return [['welcome', 5], ['warmup', 5], ['reading', 12], ['maths', 12], ['practice', 8], ['wrapup', 3]];
  const subject: BlockType = idx % 2 === 0 ? 'reading' : 'maths';
  return [['welcome', 3], [subject, 24], ['wrapup', 3]];
}

export function effectiveStatus(c: ChildState, s: Skill) {
  if (c.level[s.subject] > s.level) return 'got_it' as const; // baseline says already mastered
  return c.progress[s.id] ?? ('not_yet' as const);
}

const byOrder = (a: Skill, b: Skill) => a.level - b.level || a.position - b.position;

export function pickSkill(subject: Subject, kids: ChildState[], skills: Skill[]): Skill {
  const ordered = skills.filter(s => s.subject === subject).sort(byOrder);
  if (kids.length === 0) return ordered[0];
  for (const s of ordered) {
    const got = kids.filter(c => effectiveStatus(c, s) === 'got_it').length;
    if (got / kids.length < GOT_IT_TARGET) return s;
  }
  return ordered[ordered.length - 1]; // ceiling of the starter ladder
}

function pickReviewSkill(subject: Subject, kids: ChildState[], skills: Skill[]): Skill {
  const ordered = skills.filter(s => s.subject === subject).sort(byOrder);
  let best: { s: Skill; n: number } | null = null;
  for (const s of ordered) {
    const n = kids.filter(c => effectiveStatus(c, s) === 'practising').length;
    if (n > 0 && (!best || n > best.n)) best = { s, n };
  }
  return best ? best.s : pickSkill(subject, kids, skills);
}

export function pickLesson(
  lessons: Lesson[], skillId: string, variant: 'A' | 'B', materials: MaterialsLevel, allowDraft: boolean,
): Lesson | null {
  const pool = lessons.filter(l =>
    l.kind === 'skill' && l.skill_id === skillId &&
    RANK[l.materials_level] <= RANK[materials] &&
    (l.status === 'approved' || allowDraft));
  if (pool.length === 0) return null;
  const score = (l: Lesson) => (l.variant === variant ? 10 : 0) + RANK[l.materials_level]; // prefer variant, then richer materials
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

function pickFiller(kind: Lesson['kind'], lessons: Lesson[], idx: number, allowDraft: boolean): Lesson | null {
  const pool = lessons.filter(l => l.kind === kind && (l.status === 'approved' || allowDraft)).sort((a, b) => a.id.localeCompare(b.id));
  return pool.length ? pool[idx % pool.length] : null;
}

// Split into at most two sub-groups when levels in a subject differ by 2 or more.
function splitKids(subject: Subject, kids: ChildState[]): [ChildState[], ChildState[] | null] {
  if (kids.length < 4) return [kids, null];
  const sorted = [...kids].sort((a, b) => a.level[subject] - b.level[subject]);
  const spread = sorted[sorted.length - 1].level[subject] - sorted[0].level[subject];
  if (spread < 2) return [kids, null];
  const mid = Math.ceil(sorted.length / 2);
  return [sorted.slice(0, mid), sorted.slice(mid)];
}

export function generatePlan(input: PlanInput): PlanOutput {
  const { group, children, skills, lessons, lastSession, dayOfWeek } = input;
  const allowDraft = !!input.allowDraftLessons;
  const idx = dayIndex(input.planDate);
  const review = dayOfWeek === 5;
  const notes: PlanOutput['notes'] = {
    mode: review ? 'review' : 'normal', catchUpChildIds: [], missingLessonSkillIds: [], repeated: [],
  };
  notes.catchUpChildIds = children.filter(c => c.presentLast === false).map(c => c.childId);

  const items: PlanItem[] = [];
  for (const [block, minutes] of templateFor(group.sessionMinutes, idx)) {
    if (block === 'reading' || block === 'maths') {
      const subject: Subject = block;
      const [main, other] = splitKids(subject, children);
      let skill = review ? pickReviewSkill(subject, main, skills) : pickSkill(subject, main, skills);
      let variant: 'A' | 'B' = 'A';

      const last = lastSession?.taughtBySubject[subject];
      if (!review && last && (lastSession!.helpRate[last.skillId] ?? 0) > HELP_REPEAT_THRESHOLD) {
        skill = skills.find(s => s.id === last.skillId) ?? skill;
        variant = last.variant === 'A' ? 'B' : 'A';
        notes.repeated.push(subject);
      }
      const lesson = pickLesson(lessons, skill.id, variant, group.materials, allowDraft);
      if (!lesson) notes.missingLessonSkillIds.push(skill.id);

      const item: PlanItem = { block, minutes, lessonId: lesson?.id ?? null, skillId: skill.id };
      if (other) {
        const s2 = pickSkill(subject, other, skills);
        const l2 = pickLesson(lessons, s2.id, 'A', group.materials, allowDraft);
        if (!l2) notes.missingLessonSkillIds.push(s2.id);
        item.secondary = { skillId: s2.id, lessonId: l2?.id ?? null, childIds: other.map(c => c.childId) };
        item.note = 'Two sub-groups: teach the first group, give the second group the self-work task, then swap halfway.';
      }
      items.push(item);
    } else {
      const lesson = pickFiller(block === 'practice' ? 'practice' : (block as Lesson['kind']), lessons, idx, allowDraft);
      const item: PlanItem = { block, minutes, lessonId: lesson?.id ?? null };
      if (block === 'practice' && notes.catchUpChildIds.length) {
        item.note = 'Pair each child who missed last time with a buddy for a 5-minute catch-up.';
      }
      items.push(item);
    }
  }
  return { items, notes };
}
```

Teach-mode timers: scale each lesson step's minutes by `block.minutes / lesson.duration_min` and round to at least 1 minute.

**Computing `LastSession` from logs:** `helpRate[skillId]` = number of children with status `not_yet` for that skill in the last session divided by the number of children with a recorded status in that session. `taughtBySubject` comes from the last taught plan's `items` (reading and maths blocks) joined with the lesson variant.

**Unit tests (Vitest, required):**

1. 60-minute template returns 6 blocks totalling 60; 45 returns 6 totalling 45; 30 returns 3 blocks totalling 30 and alternates subject by day.
2. If 70% or more mastered the current skill, the next skill is chosen.
3. If fewer than 70% mastered, the same skill continues.
4. Baseline above a skill's level counts as mastered.
5. If more than 50% needed help last time, the same skill is repeated with the other variant.
6. Friday returns `mode: 'review'` and prefers the skill with the most `practising`.
7. Materials filtering: a `cards` lesson is never chosen for a `none` group; fallback to a `none` lesson.
8. Missing lesson yields `lessonId: null` and the skill appears in `missingLessonSkillIds` (the UI shows "No lesson written for this skill yet. Ask your coordinator").
9. Children differing by 2 or more levels with 4 or more kids produce a `secondary` sub-group.
10. Absent children appear in `catchUpChildIds`.
11. Same input twice returns identical output (deterministic).

### 8.5 Lesson card JSON (`supabase/content/lessons/*.json`)

One file per lesson. All user-facing strings are objects keyed by language. Leave `mr` as an empty string until a native speaker reviews; the UI falls back to `en`.

```json
{
  "id": "M1-02-A",
  "kind": "skill",
  "skill_id": "M1-02",
  "variant": "A",
  "duration_min": 15,
  "materials_level": "none",
  "status": "draft",
  "content": {
    "title": { "en": "Make tens with stones", "mr": "" },
    "goal": { "en": "Today we will group things in tens and read numbers up to 30.", "mr": "" },
    "materials": [
      { "en": "30 small stones or seeds per group (or dots drawn on a slate)", "mr": "" }
    ],
    "steps": [
      { "minutes": 2, "do": { "en": "Show 10 stones and count them together out loud.", "mr": "" },
        "say": { "en": "This is one group of ten.", "mr": "" } },
      { "minutes": 4, "do": { "en": "Children make their own piles of 10 from a heap. Walk around.", "mr": "" },
        "say": { "en": "How many piles do you have?", "mr": "" } },
      { "minutes": 4, "do": { "en": "Show 2 piles and 3 loose stones. Write 23 on the slate.", "mr": "" },
        "say": { "en": "Two tens and three ones. That is twenty-three.", "mr": "" } },
      { "minutes": 3, "do": { "en": "In pairs, one child makes a number up to 30, the other reads it. Swap.", "mr": "" },
        "say": { "en": "Make a number for your friend to read.", "mr": "" } },
      { "minutes": 2, "do": { "en": "Clap game: say a number, children show the tens and ones with stones.", "mr": "" },
        "say": { "en": "Show me seventeen!", "mr": "" } }
    ],
    "check": { "en": "Ask each child to show 17 with stones. Mark Got it, Practising or Needs help.", "mr": "" },
    "if_struggling": { "en": "Stay with 10 to 20 and use fewer stones.", "mr": "" },
    "if_ahead": { "en": "Go up to 50 and let the child write each number on the slate.", "mr": "" },
    "tips": [ { "en": "If children are shy, start with a counting song.", "mr": "" } ]
  }
}
```

Required fields for every skill lesson: `title`, `goal`, `materials`, `steps` (4 to 6, each with `minutes`, `do`, `say`), `check`, `if_struggling`, `if_ahead`. Filler lessons (`welcome`, `warmup`, `practice`, `wrapup`) need `title`, `steps`, and optionally `tips`. A validator in `scripts/seed-content.ts` must reject files missing required fields and must fail if the sum of step minutes differs from `duration_min` by more than 1.

Second full example the agent must also write exactly (`R1-01-A`, Read two-letter words, 12 minutes, `materials_level: "slate"`): show 3 picture words using two letters, blend sounds aloud ("say each letter, then slide them together"), children trace and read each word, a pair "word hunt" around the room, a quick check reading 3 words each. Use only generic example words and letters; the volunteer chooses the child's home-language equivalents. Mark `status: "draft"`.

### 8.6 Content to author (agent task, before demo)

| What | Count | Notes |
|---|---|---|
| Skill lessons, variant A | 16 (one per skill in 8.2) | Follow the schema above. English first. `status: draft` |
| Skill lessons, variant B | at least 8 | A different activity for the same skill, used for repeats. The generator falls back to A if B is missing |
| Welcome lessons | 3 | Greeting song or circle, attendance ritual, norms ("we listen, we try, we help") |
| Warm-up games | 4 | Counting claps, action rhymes, "I spy" with letters, number hopscotch |
| Practice lessons | 3 | Pair reading, number partner game, draw and tell |
| Wrap-up lessons | 3 | "One thing I learned", exit-ticket question, preview tomorrow |

Rules for authoring:

- Zero-cost materials first (stones, sticks, seeds, slate, drawing on the ground). Printed cards are optional upgrades.
- Short sentences, concrete actions, a `say` line for every step so a nervous volunteer can read it aloud.
- No copying from copyrighted books, worksheets or published assessment tools. Write original activities.
- Do not include images of children. Use illustrations or simple line drawings only if needed.
- Every lesson ends with a reminder strip, shown by the UI (not stored per lesson): "Keep the session in an open, visible place. Praise effort. Never promise secrecy."
- All lessons remain `status: "draft"` until a human teacher reviews them (`TODO(human)` in `HUMAN_TODO.md`). In demo mode (`VITE_DEMO_MODE=true`) drafts are allowed. In production they are not, so the generator reports missing lessons until a teacher approves them.

### 8.7 Plan UX rules

- A plan for the next teaching day is generated and cached whenever the app syncs. Cache plans for the next 3 teaching days.
- Home shows a **Today's plan is ready** card with: level labels, the "Bring:" materials list (union of the lessons' `materials`), and a primary **Start teaching** button.
- **Swap a lesson** (any block): choose another approved lesson for the same skill or a filler of the same kind. Record the swap in the plan item `note`.
- **Stuck?** button in teach mode opens a bottom sheet with the lesson's `tips`, `if_struggling`, and a **Message coordinator** action (opens `sms:` or `tel:` with the coordinator's number if stored, else a note field that syncs later).
- **First-week coaching:** for the first 5 sessions of a volunteer, show a short coaching banner on the plan overview (how to greet, run a game, handle a noisy group). Content lives in `locales/*.json` under `coaching.*`.
- **Hours** are computed from `sessions.started_at` to `ended_at` and shown on More via the `volunteer_hours` view.

---
## 9. Routes and access guards

Routes are not security boundaries (RLS is). Guards exist for usability.

| Route | Who | Purpose |
|---|---|---|
| `/` | public | Homepage |
| `/safety` | public | How to report a concern, Childline 1098, emergency 112 |
| `/privacy` | public | Plain-language privacy summary (English and Marathi) |
| `/login` | public | Email and password login |
| `/apply` | public | Volunteer application (name, phone, email, password); creates a `pending` account |
| `/pending` | pending user | Status screen: pending, approved or needs information |
| `/app` | volunteer, coordinator | **Today**: plan card, week progress, notes |
| `/app/plan/:date` | volunteer, coordinator | Plan overview and swap |
| `/app/teach/:planId` | volunteer, coordinator | Teach mode |
| `/app/log/:sessionId` | volunteer, coordinator | Quick log |
| `/app/children` | volunteer, coordinator | Children list for the group |
| `/app/children/new` | volunteer, coordinator | Step 0 consent, then child basics |
| `/app/children/:id` | volunteer, coordinator | Child profile, progress, migration notes, passport link |
| `/app/children/:id/baseline` | volunteer, coordinator | Baseline or re-check |
| `/app/urgent` | volunteer, coordinator | Urgent concern guidance and form |
| `/app/sync` | volunteer, coordinator | Sync status, pending and failed items, Sync now |
| `/app/more` | volunteer, coordinator | Language, hours, device PIN, sign out |
| `/coord` | coordinator | Dashboard: groups, attendance, progress, needs attention |
| `/coord/groups` and `/coord/groups/:id` | coordinator | Create and edit groups, assign children and volunteer |
| `/coord/volunteers` | coordinator | Approve volunteers, record conduct and orientation, assign villages |
| `/coord/urgent` | safeguarding lead | Concern list with timers, acknowledge, action, close |
| `/coord/content` | coordinator, admin | Lesson library list and preview; approve a lesson |
| `/admin/users` | admin | Roles, safeguarding lead flag, disable accounts |
| `/admin/villages` | admin | Manage villages |
| `/print/passport/:childId` | volunteer, coordinator | Printable learning passport |

Guard rules: unauthenticated users go to `/login`; `pending` users can only see `/pending`; role mismatch shows "You do not have access to this record." Navigation shows only what the role can use.

---

## 10. Authentication and sessions

- Supabase Auth, email plus password. `/apply` calls `signUp` with `options.data = { full_name, phone }`. Role never comes from the client (the `handle_new_user` trigger ignores it).
- Coordinator and admin accounts are created by an admin in the Supabase dashboard or a script, then promoted by SQL or the admin UI.
- After login, load `profiles` row with `select` on own id. If `status != 'active'` route to `/pending` or show "Account disabled".
- Idle timeout: coordinators and admins sign out after 30 minutes of inactivity; volunteers after 12 hours of activity.
- **Offline and expiry rule:** when a session expires, never delete drafts. Show a lock screen that asks for the device PIN to view local data and requires online login before the outbox is allowed to sync.
- Logout clears Dexie tables for synced data, keeps unsynced encrypted drafts only if the user chooses "Keep unsent work" (default keeps them, warn clearly), and removes keys from memory.
- Rate limiting and lockout: use Supabase Auth's built-in rate limits; show generic error messages ("Email or password is incorrect").
- Phone OTP and TOTP MFA are documented as planned. Do not build them in Lite.

---

## 11. UI design system

The approved homepage mockup (add it to `docs/design/homepage.png`) is the visual reference. Keep its warm, hopeful, rounded feel across the whole app. Do not use a generic blue/grey admin look.

### 11.1 Design tokens (`web/src/styles/tokens.css`)

```css
:root {
  /* Brand */
  --color-primary: #006B62;
  --color-primary-hover: #005A53;
  --color-primary-deep: #064E49;
  --color-accent: #F59E0B;          /* saffron: shapes, icons, underlines ONLY */
  --color-accent-text: #B45309;     /* use for any amber text or small accent */
  --color-success: #18794E;

  /* Surfaces and text */
  --color-bg: #FFF9EF;
  --color-surface: #FFFFFF;
  --color-border: #EEE7DA;
  --color-text: #173B3A;
  --color-text-muted: #647573;      /* 14px and above only */

  /* Tints */
  --tint-mint: #E7F5EF;
  --tint-sky: #E8F3FA;
  --tint-peach: #FFF0DC;

  /* Status */
  --color-danger: #B42318;
  --tint-danger: #FDECEA;
  --color-info: #1D6FA5;

  /* Role accents */
  --role-volunteer-bg: #E7F5EF;   --role-volunteer-fg: #18794E;
  --role-coordinator-bg: #E8F3FA; --role-coordinator-fg: #1D6FA5;
  --role-partner-bg: #EEEAFB;     --role-partner-fg: #5B4BB7;
  --role-district-bg: #FFF0DC;    --role-district-fg: #9A5500;

  /* Shape and depth */
  --radius-card: 20px;
  --radius-input: 14px;
  --radius-pill: 999px;
  --shadow-card: 0 8px 24px rgba(23, 59, 58, 0.08);
  --shadow-raised: 0 16px 40px rgba(23, 59, 58, 0.12);
  --focus-ring: 0 0 0 3px #FFF9EF, 0 0 0 6px #006B62;

  /* Spacing (4px base) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px;
}
```

`tailwind.config.ts` extends the theme (never overrides defaults wholesale):

```ts
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: 'var(--color-primary)', hover: 'var(--color-primary-hover)', deep: 'var(--color-primary-deep)' },
        accent: { DEFAULT: 'var(--color-accent)', text: 'var(--color-accent-text)' },
        success: 'var(--color-success)',
        danger: { DEFAULT: 'var(--color-danger)', tint: 'var(--tint-danger)' },
        cream: 'var(--color-bg)', surface: 'var(--color-surface)', line: 'var(--color-border)',
        ink: { DEFAULT: 'var(--color-text)', muted: 'var(--color-text-muted)' },
        mint: 'var(--tint-mint)', sky: 'var(--tint-sky)', peach: 'var(--tint-peach)',
      },
      fontFamily: {
        display: ['Poppins', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        body: ['Noto Sans', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        script: ['Kalam', 'cursive'],
      },
      borderRadius: { card: 'var(--radius-card)', input: 'var(--radius-input)' },
      boxShadow: { card: 'var(--shadow-card)', raised: 'var(--shadow-raised)' },
    },
  },
};
```

### 11.2 Typography

| Style | Desktop | Mobile | Weight | Use |
|---|---|---|---|---|
| Display | 56/60 | 36/40 | 700 | Homepage headline only |
| H1 | 40/48 | 30/38 | 700 | Page titles |
| H2 | 32/40 | 24/32 | 600 | Section titles |
| H3 | 24/32 | 20/28 | 600 | Card titles |
| Body large | 18/28 | 17/27 | 400 | Intro text; teach-mode `say` lines use 22/32 |
| Body | 16/26 | 16/26 | 400 | Default and forms |
| Small | 14/22 | 14/22 | 400 | Helper text, table cells |
| Caption | 12/18 | 12/18 | 500 | Labels only, never essential info |
| Script | 28 to 36 | 24 to 28 | 400 | Decorative taglines only (Kalam) |

Devanagari gets about 10% more line height and is never set below 14 px. Allow 20 to 30% longer strings in Marathi; never truncate labels.

### 11.3 Layout rules

- Mobile first at 360 to 390 px. Touch targets at least 48 by 48 px with 8 px gaps.
- Cards: 20 px radius, 16 px padding on mobile and 24 px on desktop, 1 px `--color-border`, warm shadow. Inputs: 14 px radius, 48 px minimum height. Buttons: pill, 48 px minimum height. One primary button per view.
- Volunteer shell: 64 px top bar, 64 px bottom navigation with 4 items (**Today, Children, Log, More**), floating **Urgent concern** button above the bar on the right. Add at least 160 px bottom padding to every volunteer screen so the floating button never covers actions.
- Coordinator shell on desktop: 264 px sidebar plus 64 px top bar; on mobile it collapses to a bottom bar. Tables become stacked cards below 768 px.
- Breakpoints: 640, 768, 1024, 1280. Public container max 1200 px; app content max 1280 px; forms max 640 px.

### 11.4 Contrast and accessibility (enforced in CI)

- Saffron `#F59E0B` on cream is about 2:1 and fails for text. Use it for large shapes, icons and underlines only. Use `#B45309` for any amber text.
- The homepage headline's second line ("for Every Child") must use `--color-accent-text` or a darker orange, not saffron.
- Muted text only at 14 px and above.
- Status is never conveyed by colour alone: every badge has an icon and a label.
- Visible focus ring on every interactive element; full keyboard operation; landmarks and logical headings; every input has a visible label; errors are linked to fields and announced.
- Honour `prefers-reduced-motion`: remove drift, slides and pulses.
- Add a Vitest test that computes contrast ratios for each text/background token pair used in the app and fails below 4.5:1 (3:1 for large text).

### 11.5 Status badges

| State | Background | Text | Icon |
|---|---|---|---|
| Got it / Verified / Synced | `--tint-mint` | `--color-success` | Check |
| Practising / Pending sync / Conflict | `--tint-peach` | `--color-accent-text` | Hourglass or cloud-up |
| Needs help | `--tint-peach` | `--color-accent-text` | Help circle |
| Reported / Draft | `--tint-sky` | `--color-info` | Speech bubble or pencil |
| Unknown | white with border | muted | Question mark |
| Failed | `--tint-danger` | `--color-danger` | Cross |

"Needs help" is deliberately not red; red is reserved for the Urgent concern button and failures.

### 11.6 Components to build (and no others)

`AppShell`, `PublicNavbar`, `BottomNav`, `Sidebar`, `Button`, `Card`, `StatCard`, `Input`, `Select`, `Badge`, `SyncStatus`, `OfflineBanner`, `Stepper`, `ConsentPanel`, `LanguageSwitcher`, `UrgentConcernButton`, `UrgentConcernForm`, `TodayCard`, `PlanTimeline`, `TeachStep`, `LogRow`, `ProgressToggle` (three-state), `PassportCard`, `DataTable`, `EmptyState`, `ErrorState`, `LoadingSkeleton`, `Modal`, `Toast`, `DemoRibbon`.

All use tokens. No ad hoc colours.

### 11.7 Motion

150 ms for hover and press, 250 ms for panels, 400 ms for page entrance. Fade plus 8 px slide on route change. Button press scales to 0.98. Present/Absent and progress toggles change colour and show a check icon immediately. Sync badge pulses while syncing and shows a check when done. No confetti in consent or safeguarding screens.

### 11.8 Copy and tone

Warm, plain, respectful. Short sentences. These strings go in `locales/en.json`:

| Key | English |
|---|---|
| `greeting` | Namaste, {{name}}. Here is your day. |
| `offline` | You are offline. Your work is saved on this phone. |
| `synced` | All your work is saved and sent. |
| `consent.blocker` | Before we ask anything about the child, we need the family's permission. |
| `urgent.prompt` | Is a child in danger right now? Call 1098 or 112, then tell us. |
| `empty.children` | Nothing here yet. Add your first child. |
| `error.generic` | That did not go through. Your work is safe. Try again. |
| `access.denied` | You do not have access to this record. |
| `plan.ready` | Today's plan is ready |
| `plan.missingLesson` | No lesson written for this skill yet. Ask your coordinator. |
| `returned` | A quick correction is needed. Tap to see the note. |

---

## 12. Screens

Build in this order of importance. Wireframes are layout guides, not pixel specs.

### 12.1 Public homepage (rebuild the mockup in code)

Structure: `PublicNavbar`, hero, role cards, closing band, footer.

1. **Navbar** (cream): header mark (heart in hands, built as an SVG you draw) with `VATSALYA` and "Every Child Matters"; links Home (active, saffron underline), About, For Volunteers, For Partners, Resources; a **Report a child safety concern** link (Childline 1098) always visible in a thin top strip; language switcher (`mr | en`); outlined **Login** pill and filled **Join as a Volunteer** pill. Collapse links into a menu below 1100 px; Login stays visible.
2. **Hero** on a cream-to-warm gradient with soft village hills. Left: eyebrow "Connect • Support • Empower"; Display headline **"Building Brighter Futures"** in deep teal and **"for Every Child"** in dark amber (not pale saffron); paragraph: "VATSALYA is a digital platform that connects vulnerable and migrant children with education, healthcare and essential support through the power of communities, volunteers and technology."; buttons **Join as a Volunteer** (filled, arrow) and **Learn More** (outlined). Right: a decorative hero illustration with a script note "Safe, Supported, Seen" and a small heart. Hero art is an optimized WebP, `alt=""`, and never uses photographs of real children without documented consent. Label it illustrative.
3. **Role cards** in a white rounded container overlapping the hero bottom with a soft gradient mask (no hard seam): **For Volunteers, For Coordinators, For NGOs and Partners, For District and Taluka Admins**. Each card is a single link with a tinted circular icon, role-coloured title, two-line description and "Learn More". Partners and District cards link to a "Planned" page that states the feature is not available yet. Do not show a public "System Admins" card. Desktop four across, tablet two by two, mobile a single column.
4. **Closing band:** illustrated hills and village silhouettes, script line "Together for a more inclusive tomorrow" with a heart divider, footer line "VATSALYA | Education • Health • Safety • Opportunity" at 14 px or larger.
5. **Footer:** links to Privacy, Safety, Help, language switcher.

All text is real text, never baked into images. Fonts must be self-hosted.

### 12.2 Login and apply

Compact rounded card on cream with the logo above, clear validation, password visibility toggle, links for help. `/apply` is three short steps: details, code-of-conduct acknowledgement text (the coordinator records the signed date), then status.

### 12.3 Volunteer Home: Today

```text
+--------------------------------------+
| [mark] Namaste, [name]       [mr|en] |
| (o) Synced 2 min ago                 |
+--------------------------------------+
| Today, Tuesday . [Village]           |
| Group: Evening class . 60 min        |
| +----------------------------------+ |
| | Today's plan is ready            | |
| | Reading L1 . Maths L1            | |
| | Bring: 30 stones, slate          | |
| | [ Start teaching ]  (primary)    | |
| +----------------------------------+ |
| [Preview plan]   [Add child]         |
+--------------------------------------+
| This week: 3 of 5 sessions done      |
+--------------------------------------+
| (peach) Coordinator note             |
+--------------------------------------+
| Today | Children | Log | More        |
|                     (!) Urgent concern|
+--------------------------------------+
```

### 12.4 Plan overview

Timeline of blocks with minutes, lesson titles, a "Materials to bring" list, catch-up note, and actions **Swap a lesson** and **Start teaching**. Show missing-lesson blocks in a peach card with the `plan.missingLesson` copy.

### 12.5 Teach mode

```text
+--------------------------------------+
| Maths L1 . Step 2 of 5     04:10 left|
+--------------------------------------+
|  Children make piles of 10           |
|  from the heap of stones.            |
|                                      |
|  SAY:  "How many piles do you have?" |
|        (22px, home language)         |
|  Tip: walk around, ask each child.   |
+--------------------------------------+
| [ Stuck? ]            [ Next step -> ]|
+--------------------------------------+
```

Requirements: one step at a time, large text, visible timer (does not auto-advance), previous/next, block progress dots, a keep-screen-on request (`navigator.wakeLock` where available), works fully offline from Dexie. Starting teach mode creates a `sessions` row (client UUID, `started_at`) locally. Finishing the last block opens Quick Log.

### 12.6 Quick log

```text
+--------------------------------------+
| Log today's class        [saved]     |
| Who came?                            |
|  Asha    [ Present ] [ Absent ]      |
|  Rohan   [ Present ] [ Absent ]      |
| Tens and ones                        |
|  Asha   (Got it)(Practising)(Help)   |
|  Rohan  (Got it)(Practising)(Help)   |
| How did it go?  :)  :|  :(           |
| [ Save and send ]                    |
+--------------------------------------+
```

Present is the default for children who attended last time. Progress toggles appear only for present children and for the skill(s) taught in each block (reading and maths). Saving writes `sessions.ended_at`, `attendance`, `child_skill_progress` rows (with client UUIDs), marks the plan `taught`, queues everything in the outbox, then generates and caches the next teaching day's plan locally. Show the synced message when the outbox drains.

### 12.7 Add child (Step 0 consent, then basics)

Stepper with **Step 0 Consent** locked first. Fields: family language (Marathi, Hindi, English), consent text shown in that language with `text_version = 'v1'`, given by (parent, guardian, caregiver), their name (optional), method (spoken, written, thumbprint), witness name (required for thumbprint), then **Continue** (disabled until valid). Only then show child basics: first name or alias, birth year, home language, group. Optional "Add a migration note" opens a small form for `migration_events` (origin, destination, approximate period, reason, defaulting to `Reported`; "Unknown" is a valid value, never blank or guessed). Finish by routing to the baseline check.

Write the consent text in plain language covering: why we ask, what we record (name, age, what the child can read and count), who sees it (the volunteer and coordinators in this village, and nobody else), that it is never shared with employers, contractors or anyone else without proper legal process, and that the family can withdraw at any time. Provide English first; Marathi and Hindi are `TODO(human)` for native review. `ConsentPanel` shows Not given, Given, Withdrawn.

### 12.8 Child profile and passport

Profile shows alias, age band, home language, levels per subject (via `assessments`), skill list with `child_skill_latest` badges, migration timeline (vertical list, unknown shown as "Unknown"), and a **Withdraw consent** action (calls `withdraw_consent`, confirms in a modal, purges local data for the family). The **Learning passport** (`/print/passport/:childId`) is a single A5/A4 print layout:

```text
+--------------------------------------+
| [one-colour logo]  Learning Passport |
| Asha . age 8 . Marathi               |
| Reading: L1 (words)   Maths: L1      |
| Skills mastered: [x] ... [x] ...     |
| Last class: 12/10/2026   [QR code]   |
| Shared with the family's permission  |
+--------------------------------------+
```

The QR encodes only `children.case_code`. No names, ages or other data in the QR. Provide `@media print` styles and a Print button. Only print with guardian consent (show a confirm modal).

### 12.9 Urgent concern

Always reachable from the floating button.

```text
+--------------------------------------+
| ! Is a child in danger right now?    |
| Call 1098 (Childline) or 112 now.    |
| [Call 1098]   [Call 112]             |
+--------------------------------------+
| Village: [auto]  Category: [select]  |
| What did you see or hear? [text]     |
| How can we reach the family? [text]  |
| [Send to safeguarding lead]          |
| Offline? Saved at top priority.      |
| [Text the safeguarding lead]  (sms:) |
+--------------------------------------+
```

`Call` buttons are `tel:` links and are always shown first, offline or online. The form inserts into `urgent_concerns` with a client UUID at outbox priority 0. If offline, show the `sms:` link with a prefilled body: `URGENT <category> <village code>` (no child names). Guidance text: stay with the child where it is safe, do not question the child, do not promise secrecy. The volunteer sees the concern's status on a confirmation screen (acknowledged or not). Content never appears in dashboards.

### 12.10 Coordinator dashboard

```text
+-----------+--------------------------------------------------+
| Sidebar   | [Village v] [Last 4 weeks v]  Last updated: time |
| Dashboard | Sessions done | Avg attendance | Children active |
| Groups    |--------------------------------------------------|
| Volunteers| Groups table: volunteer, level, last session,    |
| Content   | attendance %, % Got it this week                 |
| Urgent *  |--------------------------------------------------|
|           | Needs attention: no session in 7 days, a child   |
|           | absent 3 times in a row, missing lessons        |
+-----------+--------------------------------------------------+
```

Source data: `group_stats`, `child_skill_latest`, `attendance`. Every statistic shows its date range and the last refresh time. Small numbers are shown as counts, not percentages, when a group has fewer than 5 children, and the view never shows individual children from other villages. The **Volunteers** page lists pending volunteers with checkboxes for code of conduct signed and orientation done (sets the timestamps), village assignment, and **Activate** (the trigger blocks activation until both are set).

### 12.11 Safeguarding console (coordinator with `safeguarding_lead`)

Priority list sorted by due time with timers, category, village, and status. Detail view shows the timeline from `urgent_events`. Actions call `update_concern` (Acknowledge, Add action, Escalate, Close). Hide this route from coordinators who are not leads.

### 12.12 Sync screen

Counts of Draft, Pending, Synced, Failed; list of failed items with plain-language reasons and a **Retry** button; a **Sync now** button; the device PIN lock status.

---

## 13. Offline-first implementation

### 13.1 Dexie schema (`lib/db.ts`)

```ts
import Dexie, { Table } from 'dexie';

export interface OutboxItem {
  seq?: number;
  opId: string;            // equals the row's primary key (client UUID)
  table: 'consents' | 'households' | 'children' | 'migration_events' | 'assessments' | 'session_plans'
       | 'sessions' | 'attendance' | 'child_skill_progress' | 'urgent_concerns';
  priority: 0 | 1;         // 0 = urgent concern, 1 = everything else
  payload: string;         // AES-GCM encrypted JSON
  status: 'pending' | 'failed' | 'synced';
  tries: number;
  lastError?: string;
  createdAt: number;
}

class VatsalyaDB extends Dexie {
  kv!: Table<{ key: string; value: string }>;
  children!: Table<any>;      // cache of own children (encrypted blob field `enc`)
  groups!: Table<any>;
  plans!: Table<any>;
  lessons!: Table<any>;
  skills!: Table<any>;
  drafts!: Table<any>;        // in-progress forms (encrypted)
  outbox!: Table<OutboxItem, number>;
  constructor() {
    super('vatsalya');
    this.version(1).stores({
      kv: 'key',
      children: 'id, village_id, group_id',
      groups: 'id, village_id',
      plans: 'id, group_id, plan_date',
      lessons: 'id, skill_id, kind',
      skills: 'id, subject',
      drafts: 'id, kind, updated_at',
      outbox: '++seq, opId, priority, status, createdAt',
    });
  }
}
export const db = new VatsalyaDB();
```

### 13.2 Local encryption (`lib/secureStore.ts`)

- On first use, ask the volunteer to set a device passphrase (at least 6 characters; recommend a longer phrase). Derive an AES-GCM key with PBKDF2 (SHA-256, at least 310,000 iterations, random salt stored in `kv`). Keep the derived key in memory only.
- Encrypt: children cache, drafts and outbox payloads. Lesson and skill content is not sensitive and stays plain for speed.
- A 4 to 6 digit PIN alone is brute-forceable offline. State this limit in `docs/SECURITY.md` and rely on the phone's own screen lock and device encryption as the primary control.
- Lock after 5 minutes in the background; unlock needs the passphrase.

### 13.3 Outbox and sync (`lib/outbox.ts`)

1. `enqueue(table, row, priority)` encrypts and stores the item and updates local caches optimistically. The row's `id` is generated with `crypto.randomUUID()`.
2. `syncNow()` runs when: the app opens online, connectivity returns (`online` event), after a save, and on **Sync now**. It requires an active Supabase session; otherwise it sets the lock screen.
3. Order: priority ascending, then `seq` ascending. This keeps foreign keys valid (consent, household, child, assessment, session, attendance, progress).
4. Each item is sent with `supabase.from(table).upsert(row, { onConflict })`. `onConflict` is `'id'` for all tables except `attendance`, which uses `'session_id,child_id'`.
5. Network error or 5xx: increment `tries`, retry with exponential backoff (max 5), keep `pending`.
6. 4xx (RLS denial, validation, trigger error such as missing consent): set `failed`, store a plain-language `lastError`, never retry automatically, show it on the Sync screen.
7. After success: mark `synced`, wipe the encrypted payload after 24 hours, and refresh caches.
8. Pull: on sync, fetch the volunteer's villages' groups, children, assessments, latest progress, plans for the next 3 teaching days and all approved lessons and skills into Dexie.
9. Consent withdrawal: if a pulled child has `status = 'withdrawn'`, delete that child's local cache, drafts and queued rows for that family.
10. Unsent drafts older than 14 days prompt the volunteer to sync or discard.
11. Show states with `SyncStatus`: Draft, Pending sync, Synced, Failed. Conflict handling is out of scope for Lite (server rejects stale `version` on `children` updates; show it as Failed with the reason).

### 13.4 PWA and caching

- `vite-plugin-pwa` with `registerType: 'prompt'`: precache the built app shell and fonts only; show a controlled "Update available" prompt.
- **Never cache Supabase API responses in the service worker.** Configure `runtimeCaching` with `NetworkOnly` for any URL on `*.supabase.co`. All offline data lives in Dexie.
- Manifest: name "VATSALYA", `theme_color` `#006B62`, `background_color` `#FFF9EF`, icons 192, 512 and a maskable 512; `display: 'standalone'`.
- Add a version number to the outbox schema; an old cached app that cannot validate new items must refuse to push and prompt for an update.

### 13.5 Performance budget

Initial JavaScript for the authenticated app at or under 200 KB gzipped (route-level code splitting, lazy-load `qrcode` and print pages). Test on a low-end Android profile with slow 3G throttling. Fonts: only the weights listed in section 4, WOFF2, `font-display: swap`.

### 13.6 Internationalisation

- i18next with namespaces `common`, `auth`, `consent`, `plan`, `log`, `urgent`, `coordinator`, `passport`.
- Languages `en` and `mr`. Missing Marathi strings fall back to English. `mr.json` begins mostly empty with a `TODO(human)` note; do not machine-translate consent or safeguarding text.
- Set `lang` on the `<html>` element and on mixed-language blocks. Dates use DD/MM/YYYY. No text inside images. No concatenated sentence fragments; use ICU-style placeholders.
- Lesson content uses the group's `language` field first, then falls back to English.

---
## 14. Build phases (execute in order)

Estimated for one builder using this guide: 12 working days. Rescale to your deadline. If time runs short, cut in this order: passport print polish, coordinator charts, escalation function, Hindi. **Never cut:** consent-before-data, RLS scoping, urgent concern, or the plan-to-log loop.

Write lesson content in parallel with phases 1 to 4. It is usually the slowest part.

### Phase 0: Foundations (Day 1)

Tasks:
- Initialise the pnpm workspace, `web/` (Vite React TS), Tailwind, tokens, fonts, ESLint, Prettier, Vitest.
- `supabase init`, add the four migrations from section 7, `seed.sql`.
- `AppShell`, `PublicNavbar`, `DemoRibbon`, router skeleton, i18n setup, `.env.example`, `.gitignore`.
- GitHub Actions `ci.yml` (section 17).

Exit check: `supabase db reset` succeeds, `pnpm --filter web build` succeeds, CI is green, the homepage skeleton renders.

### Phase 1: Auth, roles and RLS (Days 1 to 2)

Tasks:
- Login, apply, pending screen, profile loader, route guards, idle timeout.
- Admin bootstrap instructions in README.
- Coordinator volunteers page: approve, record conduct and orientation, assign villages.
- Write `supabase/tests/rls.test.ts` (section 16) and make it pass.

Exit check: a pending volunteer sees no children; volunteer A cannot read volunteer B's village by ID; activation without conduct and orientation fails.

### Phase 2: Consent-first child data (Days 3 to 4)

Tasks:
- Consent stepper (Step 0), household and child creation with client UUIDs, groups CRUD for coordinators, baseline check, child profile, withdrawal RPC and UI.
- Children list for the group.

Exit check: inserting a child without a consent row fails at the database; withdrawing consent hides the child and blanks personal fields; baseline writes `assessments`.

### Phase 3: Teaching plan (Days 5 to 7)

Tasks:
- `scripts/seed-content.ts` with validator; author the 16 A lessons, at least 8 B lessons and the filler lessons (section 8.6).
- Implement `generatePlan` and all 11 unit tests.
- Today card, plan overview, swap, teach mode.

Exit check: for a seeded demo group, a plan renders for the next teaching day with a lesson in every block; teach mode runs start to finish in airplane mode.

### Phase 4: Log, progress and offline (Days 8 to 9)

Tasks:
- Quick log, attendance, progress rows, next-day plan generation, volunteer hours.
- Dexie, `secureStore`, outbox, sync screen, `OfflineBanner`, PWA manifest and service worker.

Exit check: in airplane mode complete a session and log; reconnect; data syncs exactly once (retry creates no duplicates); a changed log produces a different next plan (for example "Needs help" on more than half the children repeats the skill with variant B).

### Phase 5: Safeguarding (Day 10)

Tasks:
- Urgent concern page, floating button on every volunteer screen, `tel:` and `sms:` links, outbox priority 0.
- `notify-urgent` and (if time) `escalate-urgent` Edge Functions, safeguarding console, `update_concern` RPC wiring.

Exit check: a test concern triggers an alert (log-only mode is acceptable until provider keys exist), the lead acknowledges and closes it, and the timeline shows each step. Offline, the guidance and `sms:` link still appear and the record is saved for sync.

### Phase 6: Coordinator, passport, homepage (Day 11)

Tasks:
- Coordinator dashboard from `group_stats` and `child_skill_latest`, needs-attention list.
- Passport print view with QR of `case_code` only.
- Public homepage, safety, privacy pages rebuilt per section 12.1.

Exit check: the coordinator sees attendance and progress for their villages only; the passport prints on one page; homepage passes the contrast tests.

### Phase 7: Hardening, demo and deploy (Day 12)

Tasks:
- Run `seed-demo.ts`, rehearse the demo journey (section 19), test on a real low-end Android phone with throttling.
- Security review against section 15, finish docs, deploy per section 18.

Exit check: Definition of Done (section 20) is met.

---

## 15. Safeguarding, security and privacy implementation

### 15.1 Urgent concern flow

1. Volunteer taps **Urgent concern** (floating button) or a coordinator uses the same button.
2. The screen shows `Call 1098` and `Call 112` first, then the short form.
3. The app inserts `urgent_concerns` (client UUID, outbox priority 0). A database trigger records the `raised` event.
4. A **Database Webhook** on `INSERT` into `urgent_concerns` calls the `notify-urgent` Edge Function.
5. `notify-urgent` looks up active profiles with `safeguarding_lead = true` in service-role context, sends an SMS or WhatsApp message through the provider, and inserts an `alert_sent` event. The message contains only: category, village name, a link to `/coord/urgent`, and the due time. Never include free text from the description or any child name.
6. If `SMS_PROVIDER_API_KEY` is empty, the function logs `ALERT (log-only)` with the concern id and writes the `alert_sent` event so the flow can be demoed.
7. `escalate-urgent` is a scheduled function (every 10 minutes using Supabase cron) that finds `open` concerns past `due_at`, sets status `escalated`, inserts an `escalated` event, and alerts the backup lead (the other `safeguarding_lead` profile). If scheduling is not available, add a visible **Escalate** button in the console.
8. Targets (proposed): acknowledge within 1 hour, first action documented the same day, closure reviewed weekly. Put them in `docs/SAFEGUARDING.md` and in config constants.

Edge Function skeleton (`supabase/functions/notify-urgent/index.ts`):

```ts
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const body = await req.json();               // database webhook payload
  const concern = body.record;
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: village } = await admin.from('villages').select('name').eq('id', concern.village_id).single();
  const { data: leads } = await admin.from('profiles').select('id, phone')
    .eq('safeguarding_lead', true).eq('status', 'active');

  const text = `VATSALYA urgent: ${concern.category} in ${village?.name}. Open the console. Due ${concern.due_at}.`;
  const apiKey = Deno.env.get('SMS_PROVIDER_API_KEY');
  for (const lead of leads ?? []) {
    if (apiKey && lead.phone) {
      // TODO(human): call the chosen SMS/WhatsApp provider's HTTP API here with `text` and lead.phone
    } else {
      console.log('ALERT (log-only)', concern.id);
    }
  }
  await admin.from('urgent_events').insert({ concern_id: concern.id, action: 'alert_sent', note: apiKey ? 'sent' : 'log-only' });
  return new Response('ok');
});
```

Add a shared-secret header check on the webhook (`WEBHOOK_SECRET`) and reject requests without it.

### 15.2 Legal and human requirements (document in `docs/SAFEGUARDING.md`, flag as `TODO(human)`)

- A named safeguarding lead and a backup for every active village before volunteers go live.
- Under Indian law (POCSO Act), certain offences against children must be reported to the authorities. The volunteer guidance and the escalation chain should name the District Child Protection Unit and Child Welfare Committee. Confirm exact obligations with a lawyer or the partner NGO.
- Legal review of the consent text and children's-data handling under the Digital Personal Data Protection Act before any real family is enrolled. Identify the data fiduciary (the organisation responsible).
- Volunteer code of conduct and safeguarding orientation, recorded in `profiles` before activation. Sessions are held in open, visible places with a second adult or parent nearby; a volunteer is never alone with a child in a closed space.
- Data is never shared with employers, contractors or anyone else without proper legal process. State this on the privacy page and in the consent text.
- **Do not collect Aadhaar** or any government ID.
- **Real data gate:** the public demo uses synthetic data only. Do not enrol real children until the named lead, partner NGO, legal review and retention rule exist.

### 15.3 Security checklist (implement and verify)

- HTTPS only. CSP and security headers via `web/public/_headers`:

```text
/*
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- `web/public/_redirects`: `/* /index.html 200` (SPA fallback).
- Secrets only in host environment variables; the service role key never reaches the browser bundle (CI step greps the built `dist/` for `service_role`).
- Supabase: enable email confirmation for non-demo environments, set a strong password policy, restrict redirect URLs to the deployed domain, keep the database not publicly accessible beyond the Supabase API.
- Logs and errors contain ids and correlation ids only; no names or free text from child or concern records. Add an ESLint rule or review checklist item against `console.log` of records.
- No third-party analytics or tracking scripts.
- Backups: enable Supabase automated backups (point-in-time recovery if on a plan that supports it) and do one restore drill into a scratch project before real use. Retention rule is `TODO(human)` in `docs/SECURITY.md`; note that backups retain deleted data until they age out.
- Remote revocation: disabling a profile (`status = 'disabled'`) immediately blocks RLS access. Document that unsynced drafts on a lost phone cannot be wiped until it reconnects.

---

## 16. Tests

### 16.1 RLS tests (`supabase/tests/rls.test.ts`, Vitest against local Supabase)

Setup with the service role key: create villages A and B; users `coordA` (coordinator, village A, safeguarding lead), `volA` (volunteer, village A), `volB` (volunteer, village B), `pend` (pending), `adm` (admin). Seed one consent, household, child, group, session and urgent concern in village A. Then assert:

| Actor | Action | Expected |
|---|---|---|
| `volA` | select child in village A | 1 row |
| `volB` | select the same child by id | 0 rows |
| `volB` | insert a child into village A | error |
| `pend` | select children, groups, lessons | 0 rows |
| `volA` | insert a child with no consent id or a withdrawn consent | error from trigger |
| `volA` | update own profile `role` to `admin` | error |
| `volA` | update own profile `status` to `active` | error |
| coordinator | activate a volunteer with no conduct/orientation timestamps | error |
| `volA` | select urgent concerns raised by someone else | 0 rows |
| `volA` | select own urgent concern | 1 row |
| `coordA` (lead) | `update_concern(id, 'acknowledged')` | success; event row added |
| coordinator without lead flag | `update_concern` | error |
| `adm` | select children | 0 rows |
| any authenticated | update or delete `audit_log` or `migration_events` rows | error |
| `volA` | withdraw consent, then select child | status `withdrawn`, name blanked |
| `volA` | insert same `sessions.id` twice via upsert | exactly 1 row |
| unauthenticated | select anything | 0 rows or error |

### 16.2 Unit tests

The 11 planner tests in section 8.4, the outbox ordering and idempotency tests (fake network failures), contrast tests, lesson JSON validation tests, and `withdraw` purging local data.

### 16.3 End-to-end (Playwright, one happy path)

Login as the synthetic volunteer, add a child through consent, run baseline, open today's plan, step through teach mode, complete Quick Log, confirm the sync status shows synced, raise a test urgent concern, then log in as the coordinator and confirm it appears. Run it against local Supabase in CI.

---

## 17. CI (`.github/workflows/ci.yml`)

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test            # unit and contrast tests
      - uses: supabase/setup-cli@v1
      - run: supabase start
      - run: pnpm test:rls        # supabase/tests/rls.test.ts
      - run: pnpm --filter web build
      - name: No secrets in the bundle
        run: "! grep -R \"service_role\" web/dist"
      - run: pnpm --filter web exec playwright install --with-deps chromium
      - run: pnpm test:e2e
```

Add scripts at the repo root: `lint`, `typecheck`, `test`, `test:rls`, `test:e2e`. A merge must be blocked by any failure.

---

## 18. Deployment

### 18.1 Supabase (database and functions)

1. Create a Supabase project in an India region if available (record the region in `docs/DEPLOYMENT.md`; if unavailable, flag `TODO(human)` about data residency).
2. Link and push:

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push                                 # runs the four migrations
pnpm tsx scripts/seed-content.ts                 # use the service role key from .env
supabase functions deploy notify-urgent
supabase functions deploy escalate-urgent
supabase secrets set WEBHOOK_SECRET=<random> SMS_PROVIDER_API_KEY=<key-or-empty> SMS_PROVIDER_SENDER=<sender>
```

3. In the Supabase dashboard: create a Database Webhook on `INSERT` of `urgent_concerns` pointing to the `notify-urgent` function with the `WEBHOOK_SECRET` header; schedule `escalate-urgent` every 10 minutes; set Auth Site URL and redirect URLs to the production domain; set the password policy.
4. Bootstrap the first admin (section 6). Do not run `seed-demo.ts` against a production project that will hold real data; use a separate demo project for the public demo.

### 18.2 Frontend (Cloudflare Pages)

- Connect the GitHub repo. Build command: `pnpm install --frozen-lockfile && pnpm --filter web build`. Output directory: `web/dist`. Node version 20.
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DEMO_MODE` (`true` only for the demo project).
- Preview deployments for pull requests; production from `main`.
- Check after deploy: HTTPS works, headers from `_headers` are present, the PWA installs, and the offline flow works with the service worker active.

Alternatives: Vercel (`vercel.json` with a rewrite to `/index.html` and the same headers) or Netlify. Behaviour must be identical.

### 18.3 Environments

| Environment | Data | Supabase project | Notes |
|---|---|---|---|
| Local | synthetic | `supabase start` | Never copy real data here |
| Demo | synthetic | separate cloud project | `VITE_DEMO_MODE=true`, DEMO DATA ribbon, drafts allowed |
| Pilot | real, only after the gates in 15.2 | separate cloud project | `VITE_DEMO_MODE=false`, approved lessons only, email confirmation on |

Known risk: a single Supabase project is a single point of failure. Record this in `docs/DEPLOYMENT.md` along with recovery steps (restore from backup, redeploy functions, re-run content seed).

---

## 19. Demo seed and demo journey

`scripts/seed-demo.ts` (service role, refuses to run if `VITE_DEMO_MODE` is not `true`) creates:

- Villages `Demo Village A` and `Demo Village B` (already seeded).
- Users (password from `DEMO_USER_PASSWORD`): `coordinator@demo.example` (coordinator, safeguarding lead, village A), `backup@demo.example` (coordinator, safeguarding lead, village A), `volunteer1@demo.example` (active, village A), `volunteer2@demo.example` (active, village B), `pending@demo.example` (pending), `admin@demo.example`.
- One group in Village A (60 minutes, materials `slate`, Marathi) assigned to `volunteer1`, with 6 synthetic children (invented aliases such as `Child A1`), baseline levels mixed across L0 and L1, and 2 earlier synthetic sessions with attendance and progress.
- A published set of approved demo lessons (from the content files, `status` set to `approved` only in the demo project).

Use `example` domains and invented aliases only. Everything shows the `DEMO DATA` ribbon.

**Five-minute demo script (also put in the README):**

1. Coordinator approves `pending@demo.example` (conduct and orientation ticked) and assigns Village A.
2. `volunteer1` opens Today and sees "Today's plan is ready".
3. Add a synthetic child: the consent step blocks everything until completed; run the baseline.
4. Switch the phone to airplane mode; open the plan and step through teach mode.
5. Log attendance and mark "Needs help" for most children; reconnect and watch sync complete once.
6. Open tomorrow's plan: the same skill repeats with a different activity.
7. Raise a synthetic urgent concern; the lead is alerted (or the log-only alert shown), acknowledges and closes it; the timeline shows every step.
8. The coordinator dashboard shows attendance and progress; log in as `volunteer2` and show that Village A's child is invisible (zero rows).
9. Print the child's learning passport.

---

## 20. Definition of done

The build is done when all of these are true:

- [ ] No child record can be created without a valid, non-withdrawn consent (verified by the RLS test, not only the UI).
- [ ] RLS suite passes in CI; a volunteer gets zero rows for another village, a pending user sees nothing, and role and status cannot be self-edited.
- [ ] Volunteer activation is blocked until conduct and orientation are recorded.
- [ ] Planner unit tests pass; a plan is produced for every block of the demo group; the plan changes after a poor log.
- [ ] Teach mode and Quick Log work fully offline; sync is idempotent; failed items show a plain reason.
- [ ] Offline local data is encrypted; logout and consent withdrawal clear it as specified.
- [ ] Urgent concern is reachable from every volunteer screen, shows 1098 and 112 first, works offline (queued plus `sms:` fallback), alerts the lead and has an audited timeline.
- [ ] The service worker never caches Supabase responses; the built bundle contains no service role key.
- [ ] Homepage matches the approved design with the listed corrections (real text, readable headline contrast, visible safety link, language switcher, no public System Admins card, 14 px minimum text).
- [ ] The 4.5:1 contrast tests pass; keyboard focus is visible; touch targets are at least 48 px.
- [ ] Authenticated app initial JavaScript is at or under 200 KB gzipped; tested on a throttled low-end phone.
- [ ] Deployed to Cloudflare Pages and Supabase; the headers and PWA install work; the demo script runs end to end.
- [ ] `docs/HUMAN_TODO.md` lists every open human task (below).
- [ ] No unbuilt feature appears as a working button; planned features are labelled "Planned".

---

## 21. `docs/HUMAN_TODO.md` (create this file with these items)

- [ ] Native Marathi review of all consent, safeguarding and lesson text; Hindi translations.
- [ ] A teacher or NGO educator reviews and approves each lesson before real use.
- [ ] Name the safeguarding lead and backup for each village; add their phone numbers.
- [ ] Choose and configure the SMS or WhatsApp provider; set `SMS_PROVIDER_API_KEY`.
- [ ] Legal review: consent design, children's-data obligations under the DPDP Act, POCSO reporting duties, and the privacy page.
- [ ] Decide the data fiduciary, retention periods and deletion rules; write `docs/SECURITY.md` retention section.
- [ ] Choose the pilot village, partner NGO and session schedule.
- [ ] Confirm the Supabase India region and data residency.
- [ ] Run one backup restore drill.
- [ ] Redraw the logo as SVG with text outlined; produce 32, 180, 192, 512 and maskable 512 icons (never recolour or stretch it).
- [ ] Replace AI-generated hero artwork with illustration or consented photography for the live product, or label it illustrative.

---

## 22. Working agreements for the coding agent

- Follow the phases; commit per phase; keep commits small and descriptive.
- Prefer boring, readable code. Pure functions for the planner. No premature abstractions.
- Validate every external input with zod. Never trust client-supplied role, status, village or ownership.
- Every user-facing string goes through i18n. No text in images.
- When a requirement is unclear, choose the safer, simpler option, write the assumption in `README.md` under "Assumptions", and continue.
- If a task needs credentials, accounts or decisions you do not have, add it to `docs/HUMAN_TODO.md`, implement a safe placeholder (log-only mode, draft status, demo data) and continue.
- Do not add dependencies beyond the stack in section 4 without a written reason in `README.md`.
- At the end, update `README.md` with: what works, what is planned but not built, how to run, how to deploy, and the demo script.
