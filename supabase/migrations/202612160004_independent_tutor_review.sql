begin;

-- Require a different verified administrator to review tutor applications.
create or replace function public.decide_marketplace_tutor(
  applicant uuid,
  new_status text,
  decision_note text
)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_marketplace_admin() or coalesce(auth.jwt()->>'aal', '') <> 'aal2' then
    raise exception 'An admin session with MFA is required' using errcode = '42501';
  end if;
  if applicant = auth.uid() then
    raise exception 'A different administrator must review this application' using errcode = '42501';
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
