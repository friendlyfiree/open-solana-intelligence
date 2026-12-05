begin;
set local lock_timeout = '5s';

-- The maintainer wallet and the legacy support wallet are server-only
-- configuration, like the OSI_V2_* keys.
--
-- Full maintainer access needs two credentials together: the wallet stored in
-- osi_config.admin_wallet and the authenticated Supabase maintainer identity.
-- The V1 osi_config policies let that Supabase identity update V1 rows, and
-- osi_v2_guard_config_write protected only OSI_V2_* keys. So the Supabase login
-- alone could rewrite admin_wallet to a wallet it controls and become a full
-- maintainer, which is exactly the "half-maintainer" escalation the access
-- rules forbid. support_wallet has the same shape: the login alone could
-- redirect the legacy tip recipient.
--
-- Both keys now change only through the trusted server path (postgres,
-- service_role, supabase_admin), i.e. a reviewed migration or server code,
-- never the browser console. No current page renders a control that writes
-- them, so no visible action is removed. Reads are unchanged.
--
-- Additive only: one guard function body is replaced with the same checks plus
-- the two key names. No row, table, trigger or policy is added, changed or
-- removed.

create or replace function public.osi_v2_guard_config_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  old_is_protected boolean := false;
  new_is_protected boolean := false;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    old_is_protected := old.key like 'OSI_V2_%'
      or old.key in ('admin_wallet', 'support_wallet');
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    new_is_protected := new.key like 'OSI_V2_%'
      or new.key in ('admin_wallet', 'support_wallet');
  end if;

  if (old_is_protected or new_is_protected)
     and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    raise exception 'OSI V2 configuration requires the trusted server path'
      using errcode = '42501';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end
$$;

commit;
