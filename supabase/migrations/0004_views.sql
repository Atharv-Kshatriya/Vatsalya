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
