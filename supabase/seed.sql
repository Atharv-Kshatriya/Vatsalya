-- Synthetic villages for local development and demo testing
insert into villages (id, name, block, district)
values
  ('11111111-1111-1111-1111-111111111111', 'Demo Village A', 'Demo Block', 'Demo District'),
  ('22222222-2222-2222-2222-222222222222', 'Demo Village B', 'Demo Block', 'Demo District'),
  ('33333333-3333-3333-3333-333333333333', 'Demo Village C', 'Demo Block', 'Demo District')
on conflict (id) do nothing;
