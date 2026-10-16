-- 0005_transfers.sql
-- Enables privacy-preserving cross-village child lookup by case code and digital record transfer.

-- 1. Secure RPC: Lookup Child Passport by case code
-- Returns ONLY educational milestones and alias; never exposes phone numbers, guardian contact or private fields.
create or replace function lookup_child_passport(p_case_code text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  ch record;
  v_name text;
  r_level int := 0;
  m_level int := 0;
  skills_arr jsonb := '[]'::jsonb;
  res jsonb;
begin
  -- Require active caller
  if app_role() is null then
    raise exception 'Unauthorized';
  end if;

  -- Match non-derivable case code (case-insensitive)
  select * into ch from children
  where upper(case_code) = upper(trim(p_case_code))
    and status != 'withdrawn';

  if ch.id is null then
    return null;
  end if;

  -- Origin village name
  select name into v_name from villages where id = ch.village_id;

  -- Latest baseline / recheck levels
  select coalesce(level, 0) into r_level from assessments
  where child_id = ch.id and subject = 'reading'
  order by assessed_at desc limit 1;

  select coalesce(level, 0) into m_level from assessments
  where child_id = ch.id and subject = 'maths'
  order by assessed_at desc limit 1;

  -- Mastered skills summary
  select coalesce(jsonb_agg(jsonb_build_object(
    'skill_id', csp.skill_id,
    'status', csp.status,
    'recorded_at', csp.recorded_at
  )), '[]'::jsonb)
  into skills_arr
  from child_skill_progress csp
  where csp.child_id = ch.id and csp.status in ('got_it', 'practising');

  res := jsonb_build_object(
    'id', ch.id,
    'case_code', ch.case_code,
    'first_name', ch.first_name,
    'birth_year', ch.birth_year,
    'home_language', ch.home_language,
    'origin_village_id', ch.village_id,
    'origin_village_name', coalesce(v_name, 'Previous Village'),
    'reading_level', r_level,
    'maths_level', m_level,
    'skills', skills_arr,
    'status', ch.status,
    'version', ch.version
  );

  return res;
end $$;

-- 2. Secure RPC: Transfer child to local village and group
create or replace function transfer_child_record(
  p_case_code text,
  p_destination_village uuid,
  p_destination_group uuid default null,
  p_origin_text text default null,
  p_reason text default 'Seasonal migration'
)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  ch record;
  dest_village_name text;
  evt_id uuid := gen_random_uuid();
begin
  -- Caller must be authorized in destination village
  if not in_village(p_destination_village) and app_role() != 'admin' then
    raise exception 'You do not have permission in the destination village';
  end if;

  select * into ch from children
  where upper(case_code) = upper(trim(p_case_code))
    and status != 'withdrawn';

  if ch.id is null then
    raise exception 'Child record not found';
  end if;

  -- Look up destination village name
  select name into dest_village_name from villages where id = p_destination_village;

  -- Record migration event (append-only timeline)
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
  ) values (
    evt_id,
    p_destination_village,
    ch.household_id,
    ch.id,
    coalesce(p_origin_text, 'Previous settlement'),
    coalesce(dest_village_name, 'New village'),
    to_char(now(), 'Mon YYYY'),
    p_reason,
    'verified',
    auth.uid()
  );

  -- Update child record to point to new village and group
  update children set
    village_id = p_destination_village,
    group_id = p_destination_group,
    status = 'active',
    updated_at = now(),
    version = ch.version + 1
  where id = ch.id;

  -- Audit log entry
  insert into audit_log (actor, action, entity, entity_id, meta)
  values (
    auth.uid(),
    'child_transferred',
    'children',
    ch.id::text,
    jsonb_build_object(
      'from_village', ch.village_id,
      'to_village', p_destination_village,
      'migration_event_id', evt_id
    )
  );

  return jsonb_build_object(
    'success', true,
    'child_id', ch.id,
    'new_village_id', p_destination_village,
    'new_group_id', p_destination_group,
    'migration_event_id', evt_id
  );
end $$;
