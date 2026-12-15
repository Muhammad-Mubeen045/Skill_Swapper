begin;

create or replace function public.has_verified_marketplace_email()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users
    where id = (select auth.uid()) and email is not null and email_confirmed_at is not null
  );
$$;
revoke all on function public.has_verified_marketplace_email() from public, anon, authenticated;
grant execute on function public.has_verified_marketplace_email() to authenticated;

create or replace function public.is_marketplace_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_verified_marketplace_email() and exists (
    select 1 from public.marketplace_admins where user_id = (select auth.uid())
  );
$$;

alter policy profile_self_read on public.marketplace_profiles
using ((select public.has_verified_marketplace_email()) and id = (select auth.uid()));

alter policy application_self_or_admin_read on public.marketplace_tutor_applications
using (
  (select public.has_verified_marketplace_email()) and (
    user_id = (select auth.uid()) or (
      (select auth.jwt()->>'aal') = 'aal2' and (select public.is_marketplace_admin())
    )
  )
);

alter policy application_tutor_insert on public.marketplace_tutor_applications
with check (
  (select public.has_verified_marketplace_email()) and user_id = (select auth.uid()) and status = 'pending'
  and exists (
    select 1 from public.marketplace_profiles p where p.id = user_id and p.role = 'tutor'
  )
);

alter policy requests_self_read on public.marketplace_learning_requests
using ((select public.has_verified_marketplace_email()) and learner_id = (select auth.uid()));

alter policy requests_learner_insert on public.marketplace_learning_requests
with check (
  (select public.has_verified_marketplace_email()) and learner_id = (select auth.uid()) and exists (
    select 1 from public.marketplace_profiles p where p.id = learner_id and p.role = 'learner'
  )
);

commit;
