-- TEMPORARY, DO NOT MERGE. Weakens one policy or trigger per RLS spec to prove the suite catches it.

-- 1. Area scoping: children readable by any volunteer or coordinator, in any village.
drop policy children_read on children;
create policy children_read on children for select using (app_role() in ('volunteer', 'coordinator'));

-- 2. Consent before data: no trigger.
drop trigger children_require_consent on children;

-- 3 + 4. Vetting before activation and no self-promotion: keep only the status guard.
create or replace function protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
declare r user_role := app_role();
begin
  if auth.uid() is null then return new; end if;
  if (new.status is distinct from old.status
      or new.conduct_signed_at is distinct from old.conduct_signed_at
      or new.orientation_done_at is distinct from old.orientation_done_at)
     and (r is null or r not in ('coordinator', 'admin')) then
    raise exception 'Only a coordinator or admin can change status or vetting';
  end if;
  return new;
end $$;

-- 5. Urgent concerns readable by everyone.
drop policy concerns_read on urgent_concerns;
create policy concerns_read on urgent_concerns for select using (true);

-- 6. Admin routine access: consents readable by anyone assigned to the village, whatever their role.
drop policy consents_rw on consents;
create policy consents_rw on consents for select using (in_village(village_id));

-- 7. Append-only: give back update and delete.
grant update, delete on audit_log, migration_events to authenticated;

-- 8. withdraw_consent no longer blanks the child.
create or replace function withdraw_consent(p_consent uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  select village_id into v from consents where id = p_consent;
  if v is null or not in_village(v) or app_role() not in ('volunteer', 'coordinator') then
    raise exception 'Not allowed';
  end if;
  update consents set withdrawn_at = now() where id = p_consent and withdrawn_at is null;
  insert into audit_log (actor, action, entity, entity_id) values (auth.uid(), 'consent_withdrawn', 'consents', p_consent::text);
end $$;

-- 9. Idempotent session writes: retries can no longer update the existing row.
drop policy sessions_upd on sessions;
