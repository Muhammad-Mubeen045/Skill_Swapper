begin;

create or replace function public.create_marketplace_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.marketplace_profiles (id, role)
  values (
    new.id,
    case when new.raw_user_meta_data->>'account_role' = 'tutor' then 'tutor' else 'learner' end
  );
  return new;
end;
$$;

alter policy application_tutor_insert on public.marketplace_tutor_applications
with check (
  user_id = (select auth.uid()) and status = 'pending'
  and exists (
    select 1 from public.marketplace_profiles p where p.id = user_id and p.role = 'tutor'
  )
);

alter policy requests_learner_insert on public.marketplace_learning_requests
with check (
  learner_id = (select auth.uid()) and exists (
    select 1 from public.marketplace_profiles p where p.id = learner_id and p.role = 'learner'
  )
);

commit;
