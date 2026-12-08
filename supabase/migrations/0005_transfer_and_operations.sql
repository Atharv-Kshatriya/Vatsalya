-- 0005_transfer_and_operations.sql
-- Enables Digital Migration Record Transfer, Partner/NGO Referrals, and Certificate Issuance.

-- 1. Secure Lookup for receiving a child with a Learning Passport QR/case_code
create or replace function lookup_migrant_child(p_case_code text)
returns table (
  id uuid,
  first_name text,
  birth_year int,
  home_language text,
  status text,
  origin_village_id uuid,
  origin_village_name text,
  reading_level int,
  maths_level int
)
language plpgsql security definer set search_path = public as $$
declare
  ch record;
  r_lvl int := 0;
  m_lvl int := 0;
begin
  select c.*, v.name as v_name into ch
  from children c
  join villages v on v.id = c.village_id
  where c.case_code = upper(trim(p_case_code))
    and c.status = 'active';

  if ch.id is null then
    return;
  end if;

  select coalesce((select level from assessments where child_id = ch.id and subject = 'reading' order by assessed_at desc limit 1), 0) into r_lvl;
  select coalesce((select level from assessments where child_id = ch.id and subject = 'maths' order by assessed_at desc limit 1), 0) into m_lvl;

  id := ch.id;
  first_name := ch.first_name;
  birth_year := ch.birth_year;
  home_language := ch.home_language;
  status := ch.status;
  origin_village_id := ch.village_id;
  origin_village_name := ch.v_name;
  reading_level := r_lvl;
  maths_level := m_lvl;
  return next;
end $$;

-- 2. Claim / Transfer Migrant Child to New Village & Group
create or replace function transfer_migrant_child(
  p_child_id uuid,
  p_target_village uuid,
  p_target_group uuid,
  p_origin_text text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare
  old_v_id uuid;
  old_v_name text;
  new_v_name text;
begin
  -- Ensure caller is volunteer or coordinator in the target village
  if not in_village(p_target_village) then
    raise exception 'You do not have access to transfer a child into this village';
  end if;

  select c.village_id, v.name into old_v_id, old_v_name
  from children c
  join villages v on v.id = c.village_id
  where c.id = p_child_id;

  if old_v_id is null then
    raise exception 'Child record not found';
  end if;

  select name into new_v_name from villages where id = p_target_village;

  -- Update child assignment to target village & group
  update children set
    village_id = p_target_village,
    group_id = p_target_group,
    updated_at = now(),
    version = version + 1
  where id = p_child_id;

  -- Log verified migration event
  insert into migration_events (
    id,
    village_id,
    household_id,
    child_id,
    origin,
    destination,
    period_text,
    reason,
    verification,
    recorded_by
  )
  select
    gen_random_uuid(),
    p_target_village,
    c.household_id,
    c.id,
    coalesce(p_origin_text, old_v_name),
    new_v_name,
    'Transferred via Passport Code',
    'Seasonal agricultural migration',
    'verified',
    auth.uid()
  from children c
  where c.id = p_child_id;

  insert into audit_log (actor, action, entity, entity_id)
  values (auth.uid(), 'child_migrated_transfer', 'children', p_child_id::text);
end $$;

-- 3. Partner / NGO Referrals Table
create table if not exists partner_referrals (
  id uuid primary key default gen_random_uuid(),
  partner_name text not null,
  contact_person text not null,
  contact_phone text not null,
  village_id uuid references villages(id),
  child_alias text not null,
  approx_age int,
  home_language text default 'mr',
  location_notes text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'enrolled', 'declined')),
  assigned_coordinator uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table partner_referrals enable row level security;

create policy "Coordinators and admins manage partner referrals" on partner_referrals
  for all using (app_role() in ('coordinator', 'admin'));

create policy "Public can submit partner referrals" on partner_referrals
  for insert with check (true);

-- 4. Volunteer Certificates Table
create table if not exists volunteer_certificates (
  id uuid primary key default gen_random_uuid(),
  cert_code text not null unique default upper(encode(extensions.gen_random_bytes(6), 'hex')),
  volunteer_id uuid not null references profiles(id) on delete cascade,
  hours_logged numeric(6,1) not null default 0,
  sessions_completed int not null default 0,
  village_name text not null,
  issued_by uuid references profiles(id),
  issued_at timestamptz not null default now()
);

alter table volunteer_certificates enable row level security;

create policy "Anyone can verify certificate by code" on volunteer_certificates
  for select using (true);

create policy "Coordinators and admins issue certificates" on volunteer_certificates
  for insert with check (app_role() in ('coordinator', 'admin'));
