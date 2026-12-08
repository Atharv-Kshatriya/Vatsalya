-- Synthetic villages for local development and demo testing
insert into villages (id, name, block, district)
values
  ('11111111-1111-1111-1111-111111111111', 'Demo Village A', 'Demo Block', 'Demo District'),
  ('22222222-2222-2222-2222-222222222222', 'Demo Village B', 'Demo Block', 'Demo District'),
  ('33333333-3333-3333-3333-333333333333', 'Demo Village C', 'Demo Block', 'Demo District')
on conflict (id) do nothing;

-- Local-only Vault values for the urgent concern webhook in 0006_urgent_automation.sql.
-- Without them every insert into urgent_concerns fails with "Urgent webhook configuration is missing".
-- Hosted projects keep their real values in Vault; this seed file only runs against local databases.
select vault.create_secret('http://host.docker.internal:54321', 'vatsalya_project_url', 'Local development only')
where not exists (select 1 from vault.secrets where name = 'vatsalya_project_url');
select vault.create_secret('local-development-only', 'vatsalya_webhook_secret', 'Local development only')
where not exists (select 1 from vault.secrets where name = 'vatsalya_webhook_secret');
