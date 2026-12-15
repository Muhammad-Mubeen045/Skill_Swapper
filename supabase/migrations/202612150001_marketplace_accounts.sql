begin;

create table public.marketplace_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('learner', 'tutor')),
  adult_confirmed_at timestamptz
);

create table public.marketplace_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.marketplace_tutor_applications (
  user_id uuid primary key references public.marketplace_profiles(id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) between 2 and 80),
  introduction text not null check (char_length(btrim(introduction)) between 20 and 800),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  submitted_at timestamptz not null default now()
);

create table public.marketplace_learning_requests (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null default auth.uid() references public.marketplace_profiles(id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) between 2 and 80),
  topic text not null check (char_length(btrim(topic)) between 3 and 100),
  goal text not null check (char_length(btrim(goal)) between 10 and 600),
  duration_minutes smallint not null check (duration_minutes in (15, 30, 60)),
  budget_pkr integer not null check (budget_pkr between 1 and 100000),
  created_at timestamptz not null default now()
);
create index marketplace_requests_owner_date on public.marketplace_learning_requests (learner_id, created_at desc);

create table public.marketplace_admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  applicant_id uuid not null,
  decision text not null check (decision in ('approved', 'declined')),
  note text not null check (char_length(btrim(note)) between 5 and 300),
  created_at timestamptz not null default now()
);

alter table public.marketplace_profiles enable row level security;
alter table public.marketplace_admins enable row level security;
alter table public.marketplace_tutor_applications enable row level security;
alter table public.marketplace_learning_requests enable row level security;
alter table public.marketplace_admin_audit enable row level security;

revoke all on public.marketplace_profiles, public.marketplace_admins,
  public.marketplace_tutor_applications, public.marketplace_learning_requests,
  public.marketplace_admin_audit from public, anon, authenticated;

grant select on public.marketplace_profiles, public.marketplace_tutor_applications,
  public.marketplace_learning_requests, public.marketplace_admin_audit to authenticated;
grant insert (user_id, subject, introduction) on public.marketplace_tutor_applications to authenticated;
grant insert (subject, topic, goal, duration_minutes, budget_pkr) on public.marketplace_learning_requests to authenticated;

create function public.create_marketplace_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.marketplace_profiles (id, role, adult_confirmed_at)
  values (
    new.id,
    case when new.raw_user_meta_data->>'account_role' = 'tutor' then 'tutor' else 'learner' end,
    case when new.raw_user_meta_data->>'adult_attested' = 'true' then now() end
  );
  return new;
end;
$$;
revoke all on function public.create_marketplace_profile() from public, anon, authenticated;
create trigger marketplace_profile_after_signup after insert on auth.users
for each row execute procedure public.create_marketplace_profile();

-- Existing identities require separate onboarding before posting an application or request.
insert into public.marketplace_profiles (id, role)
select id, 'learner' from auth.users on conflict (id) do nothing;

create function public.is_marketplace_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.marketplace_admins where user_id = auth.uid());
$$;
revoke all on function public.is_marketplace_admin() from public, anon, authenticated;
grant execute on function public.is_marketplace_admin() to authenticated;

create policy profile_self_read on public.marketplace_profiles for select to authenticated
using (id = (select auth.uid()));

create policy application_self_or_admin_read on public.marketplace_tutor_applications for select to authenticated
using (
  user_id = (select auth.uid()) or (
    (select auth.jwt()->>'aal') = 'aal2' and (select public.is_marketplace_admin())
  )
);

create policy application_tutor_insert on public.marketplace_tutor_applications for insert to authenticated
with check (
  user_id = (select auth.uid()) and status = 'pending'
  and exists (
    select 1 from public.marketplace_profiles p
    where p.id = user_id and p.role = 'tutor' and p.adult_confirmed_at is not null
  )
);

create policy requests_self_read on public.marketplace_learning_requests for select to authenticated
using (learner_id = (select auth.uid()));

create policy requests_learner_insert on public.marketplace_learning_requests for insert to authenticated
with check (
  learner_id = (select auth.uid()) and exists (
    select 1 from public.marketplace_profiles p
    where p.id = learner_id and p.role = 'learner' and p.adult_confirmed_at is not null
  )
);

create policy audit_admin_read on public.marketplace_admin_audit for select to authenticated
using ((select auth.jwt()->>'aal') = 'aal2' and (select public.is_marketplace_admin()));

create function public.decide_marketplace_tutor(
  applicant uuid,
  new_status text,
  decision_note text
)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_marketplace_admin() or coalesce(auth.jwt()->>'aal', '') <> 'aal2' then
    raise exception 'An admin session with MFA is required' using errcode = '42501';
  end if;
  if new_status is null or new_status not in ('approved', 'declined')
    or decision_note is null or char_length(btrim(decision_note)) not between 5 and 300 then
    raise exception 'Invalid application decision' using errcode = '22023';
  end if;

  update public.marketplace_tutor_applications set status = new_status
  where user_id = applicant and status = 'pending';
  if not found then return false; end if;
  insert into public.marketplace_admin_audit (actor_id, applicant_id, decision, note)
  values (auth.uid(), applicant, new_status, btrim(decision_note));
  return true;
end;
$$;
revoke all on function public.decide_marketplace_tutor(uuid, text, text) from public, anon, authenticated;
grant execute on function public.decide_marketplace_tutor(uuid, text, text) to authenticated;

commit;
