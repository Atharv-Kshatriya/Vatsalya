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
  case_code text not null unique default upper(encode(extensions.gen_random_bytes(5), 'hex')),  -- random, non-derivable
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
