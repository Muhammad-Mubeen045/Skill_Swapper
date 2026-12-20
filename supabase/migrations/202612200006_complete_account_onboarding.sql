begin;

-- Resolve an account type selected during email onboarding. Existing Auth users
-- were initially backfilled as learners, so OTP metadata alone cannot correct
-- their profile. Keep this operation self-only, verified-email-only and allow it
-- only before either role has created marketplace activity.
create or replace function public.complete_marketplace_onboarding(account_role text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_role text;
begin
  if auth.uid() is null
    or coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'false'
    or not exists (
      select 1 from auth.users
      where id = auth.uid() and email_confirmed_at is not null
    ) then
    raise exception 'A verified account is required' using errcode = '42501';
  end if;

  if account_role is null or account_role not in ('learner', 'tutor') then
    raise exception 'Invalid account type' using errcode = '22023';
  end if;

  select role into existing_role
  from public.marketplace_profiles
  where id = auth.uid()
  for update;

  if existing_role is null then
    insert into public.marketplace_profiles (id, role)
    values (auth.uid(), account_role);
    return true;
  end if;

  if existing_role = account_role then
    return true;
  end if;

  if exists (
      select 1 from public.marketplace_learning_requests
      where learner_id = auth.uid()
    ) or exists (
      select 1 from public.marketplace_tutor_applications
      where user_id = auth.uid()
    ) then
    return false;
  end if;

  update public.marketplace_profiles
  set role = account_role
  where id = auth.uid();
  return true;
end;
$$;

revoke all on function public.complete_marketplace_onboarding(text)
from public, anon, authenticated;
grant execute on function public.complete_marketplace_onboarding(text)
to authenticated;

commit;
