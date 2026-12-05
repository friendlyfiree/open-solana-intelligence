-- The maintainer wallet and the legacy support wallet are server-only
-- configuration. The Supabase maintainer login alone must not be able to
-- repoint admin_wallet: that would turn a half-maintainer into a full one.
--
-- Disposable: everything below runs inside a transaction that is rolled back.

begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

-- The guard is exercised on a scratch table that carries the production
-- trigger function, so the test does not depend on the V1 osi_config policies
-- that only exist in the hosted project. The whole transaction rolls back.
create table public.osi_test_wallet_config_guard (
  key text primary key,
  value text
);
insert into public.osi_test_wallet_config_guard(key, value) values
  ('admin_wallet', '44444444444444444444444444444444'),
  ('support_wallet', '55555555555555555555555555555555'),
  ('consensus_threshold', '3');
create trigger osi_test_wallet_config_guard
before insert or update or delete on public.osi_test_wallet_config_guard
for each row execute function public.osi_v2_guard_config_write();
grant select, insert, update, delete on public.osi_test_wallet_config_guard to authenticated;

select set_config('request.jwt.claim.sub', '77777777-7777-4777-8777-777777777777', true);
set local role authenticated;

select throws_ok(
  $$update public.osi_test_wallet_config_guard
       set value = '66666666666666666666666666666666' where key = 'admin_wallet'$$,
  '42501', 'OSI V2 configuration requires the trusted server path',
  'the Supabase login alone cannot repoint the maintainer wallet');
select throws_ok(
  $$update public.osi_test_wallet_config_guard
       set value = '66666666666666666666666666666666' where key = 'support_wallet'$$,
  '42501', 'OSI V2 configuration requires the trusted server path',
  'the Supabase login alone cannot redirect the legacy support wallet');
select throws_ok(
  $$delete from public.osi_test_wallet_config_guard where key = 'admin_wallet'$$,
  '42501', 'OSI V2 configuration requires the trusted server path',
  'the Supabase login alone cannot clear the maintainer wallet');
select throws_ok(
  $$update public.osi_test_wallet_config_guard set key = 'admin_wallet' where key = 'consensus_threshold'$$,
  '42501', 'OSI V2 configuration requires the trusted server path',
  'another row cannot be renamed into the maintainer wallet');
select throws_ok(
  $$insert into public.osi_test_wallet_config_guard(key, value) values ('OSI_V2_WRITES_ENABLED', 'true')$$,
  '42501', 'OSI V2 configuration requires the trusted server path',
  'OSI_V2_* keys stay server-only');
select lives_ok(
  $$update public.osi_test_wallet_config_guard set value = '4' where key = 'consensus_threshold'$$,
  'unprotected V1 configuration keeps its existing write path');

reset role;
select lives_ok(
  $$update public.osi_test_wallet_config_guard
       set value = '66666666666666666666666666666666' where key = 'admin_wallet'$$,
  'the trusted server path can still change the maintainer wallet');
select is(
  (select value from public.osi_test_wallet_config_guard where key = 'admin_wallet'),
  '66666666666666666666666666666666',
  'the trusted server path change is stored');

select * from finish();
rollback;
