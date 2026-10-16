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
