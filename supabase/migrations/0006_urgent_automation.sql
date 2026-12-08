-- Async HTTP delivery for urgent concerns and the 10-minute SLA escalation.
-- Shared credentials live in Supabase Vault, never in this migration.
create extension if not exists pg_net;
create extension if not exists pg_cron;

create or replace function public.notify_urgent_concern()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  webhook_secret text;
  project_url text;
begin
  select decrypted_secret into webhook_secret
  from vault.decrypted_secrets
  where name = 'vatsalya_webhook_secret';

  select decrypted_secret into project_url
  from vault.decrypted_secrets
  where name = 'vatsalya_project_url';

  if webhook_secret is null or project_url is null then
    raise exception 'Urgent webhook configuration is missing';
  end if;

  perform net.http_post(
    url := project_url || '/functions/v1/notify-urgent',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-webhook-secret', webhook_secret
    ),
    body := jsonb_build_object(
      'type', 'INSERT',
      'table', 'urgent_concerns',
      'schema', 'public',
      'record', jsonb_build_object('id', new.id),
      'old_record', null
    )
  );

  return new;
end;
$$;

create trigger urgent_concerns_notify
after insert on public.urgent_concerns
for each row execute function public.notify_urgent_concern();

select cron.schedule(
  'vatsalya-escalate-urgent',
  '*/10 * * * *',
  $$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'vatsalya_project_url') || '/functions/v1/escalate-urgent',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'vatsalya_webhook_secret')
      ),
      body := '{}'::jsonb
    );
  $$
);
