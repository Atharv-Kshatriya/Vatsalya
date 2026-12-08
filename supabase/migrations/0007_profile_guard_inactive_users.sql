-- protect_profile() checked `app_role() not in ('coordinator', 'admin')`. app_role() is NULL
-- for anyone whose status is not 'active', and `NULL not in (...)` is NULL, so the check was
-- skipped for pending and disabled users. A pending volunteer could record their own code of
-- conduct and orientation and then activate their own account, and a disabled user could set
-- their own status back to 'active'. Treat a missing role as "not staff".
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
     and (r is null or r not in ('coordinator', 'admin')) then
    raise exception 'Only a coordinator or admin can change status or vetting';
  end if;
  if new.status = 'active' and new.role = 'volunteer'
     and (new.conduct_signed_at is null or new.orientation_done_at is null) then
    raise exception 'Volunteer cannot be activated before code of conduct and safeguarding orientation are recorded';
  end if;
  return new;
end $$;
