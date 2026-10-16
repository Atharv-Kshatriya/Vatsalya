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
