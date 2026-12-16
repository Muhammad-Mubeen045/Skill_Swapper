begin;

-- No direct grants. Only the two bounded functions below expose board data.
create schema skill_forum;
revoke all on schema skill_forum from public, anon, authenticated;

create table skill_forum.members (
  id uuid primary key references auth.users(id) on delete cascade,
  alias text unique not null default ('Member ' || left(replace(gen_random_uuid()::text,'-',''),10)),
  since timestamptz not null default now(),
  actions int not null default 0
);
create table skill_forum.posts (
  id uuid primary key default gen_random_uuid(),
  author uuid references skill_forum.members(id) on delete cascade,
  parent uuid references skill_forum.posts(id) on delete cascade,
  subject text not null check (subject in ('Mathematics','Programming','Science','English','Business','Design','Other')),
  title text not null default '',
  body text not null check (char_length(body) between 15 and 2200),
  style text not null check (style in ('question','challenge','explanation','counterexample','experiment')),
  a text not null default '',
  b text not null default '',
  state text not null default 'pending' check (state in ('pending','published','declined','hidden','withdrawn')),
  chosen boolean not null default false,
  created timestamptz not null default now(),
  published timestamptz,
  check ((parent is null and style in ('question','challenge') and char_length(title) between 12 and 150 and not chosen)
      or (parent is not null and style in ('explanation','counterexample','experiment') and title='')),
  check ((style='challenge' and char_length(a) between 1 and 80 and char_length(b) between 1 and 80 and lower(a)<>lower(b))
      or (style<>'challenge' and a='' and b=''))
);
create unique index single_chosen on skill_forum.posts(parent) where chosen;
create index recent_questions on skill_forum.posts(state, parent, published desc);
create index by_member on skill_forum.posts(author,created desc);
create table skill_forum.votes (
  item uuid references skill_forum.posts(id) on delete cascade,
  member uuid references skill_forum.members(id) on delete cascade,
  primary key (item,member)
);
create table skill_forum.predictions (
  item uuid references skill_forum.posts(id) on delete cascade,
  member uuid references skill_forum.members(id) on delete cascade,
  pick text not null check (pick in ('a','b')),
  primary key (item,member)
);
create table skill_forum.flags (
  item uuid references skill_forum.posts(id) on delete cascade,
  member uuid references skill_forum.members(id) on delete cascade,
  reason text not null check (reason in ('Privacy','Abuse','Spam','Misleading')),
  resolved boolean not null default false,
  primary key (item,member)
);
create table skill_forum.decisions (
  id bigint generated always as identity primary key, actor uuid, item uuid,
  decision text not null, at_time timestamptz not null default now()
);
alter table skill_forum.members enable row level security;
alter table skill_forum.posts enable row level security;
alter table skill_forum.votes enable row level security;
alter table skill_forum.predictions enable row level security;
alter table skill_forum.flags enable row level security;
alter table skill_forum.decisions enable row level security;
revoke all on all tables in schema skill_forum from public, anon, authenticated;

-- Authored discussion starters. No invented votes, learners or tutor endorsements.
insert into skill_forum.posts (id,subject,title,body,style,a,b,state,published) values
('17170000-0000-4000-8000-000000000001','Mathematics','Can a school’s overall average rise while every class average falls?',
'Two classes take the same test twice. Class A drops from 90 to 85 and Class B from 60 to 55. The principal says the school improved. Is there any way the numbers could agree? Try changing one assumption.','challenge','It is possible','The principal must be wrong','published',now()),
('17170000-0000-4000-8000-000000000002','Business','Could a cheaper cup of chai earn the café more money?',
'Chai costs Rs. 55 per cup to make. The café sells 40 cups a day for Rs. 85 each. If the price drops to Rs. 75 and rent stays the same, how many extra cups would make the change worthwhile?','question','','','published',now()-interval '1 minute'),
('17170000-0000-4000-8000-000000000003','Programming','How could you tell whether two variables share the same list?',
'You can run a small experiment but cannot inspect the memory address. Both lists currently show the same values. What change would tell you whether one is a copy?','challenge','Change an element','Print both lists again','published',now()-interval '2 minutes');
insert into skill_forum.posts (parent,subject,body,style,state,published) values
('17170000-0000-4000-8000-000000000001','Mathematics',
'Change the number of students in each class. First, put 10 in A and 90 in B. Their combined average is (10 × 90 + 90 × 60) ÷ 100 = 63. Next, put 90 in A and 10 in B. Now it is (90 × 85 + 10 × 55) ÷ 100 = 82. Both class averages fell, yet the higher-scoring class now carries much more weight. If class sizes stayed fixed, the principal’s claim would be impossible.','counterexample','published',now());

-- Return an allowlist of display fields. Neither auth UUIDs nor email addresses leave the database.
create function skill_forum.card(p skill_forum.posts, viewer uuid, reviewing boolean)
returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object(
    'id',p.id, 'parent',p.parent, 'subject',p.subject, 'style',p.style,
    'title',p.title, 'body',p.body, 'a',p.a, 'b',p.b, 'state',p.state,
    'author',coalesce((select alias from skill_forum.members where id=p.author),'Skill Swapper'),
    'mine',coalesce(p.author=viewer,false), 'chosen',p.chosen,
    'date',coalesce(p.published,p.created),
    'teacher',exists(select 1 from public.marketplace_tutor_applications where user_id=p.author and status='approved'),
    'votes',(select count(*) from skill_forum.votes where item=p.id),
    'voted',exists(select 1 from skill_forum.votes where item=p.id and member=viewer),
    'reported',exists(select 1 from skill_forum.flags where item=p.id and member=viewer),
    'answers',(select count(*) from skill_forum.posts where parent=p.id and state='published'),
    'pick',(select pick from skill_forum.predictions where item=p.id and member=viewer),
    'results',case when p.style='challenge' and
      (p.author=viewer or exists(select 1 from skill_forum.predictions where item=p.id and member=viewer))
      then (select jsonb_build_array(count(*) filter(where pick='a'),count(*) filter(where pick='b'))
            from skill_forum.predictions where item=p.id having count(*)>=3) end,
    'flags',case when reviewing then (select array_agg(reason) from skill_forum.flags where item=p.id and not resolved) end,
    'question',(select title from skill_forum.posts where id=p.parent and state='published')
  )
$$;
revoke all on function skill_forum.card(skill_forum.posts,uuid,boolean) from public,anon,authenticated;

create function public.question_feed(mode text default 'new', thread uuid default null,
 term text default '', discipline text default '', page_no int default 1)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  viewer uuid;
  reviewer boolean := false;
  root skill_forum.posts;
  items jsonb;
  history jsonb;
begin
  if auth.uid() is not null and public.has_verified_marketplace_email()
     and coalesce(auth.jwt()->>'is_anonymous','false')='false' then
    viewer:=auth.uid();
    reviewer:=coalesce(auth.jwt()->>'aal','')='aal2' and public.is_marketplace_admin();
  end if;
  if mode is null or mode not in ('new','popular','open','challenges','mine','discussion','review','tutors')
     or page_no is null or page_no not between 1 and 10000 or char_length(term)>100 or char_length(discipline)>30
     or (mode='review' and not reviewer) or (mode='mine' and viewer is null)
     then raise exception 'Unavailable' using errcode='42501'; end if;
  if mode='discussion' then
    select * into root from skill_forum.posts where id=thread and parent is null and state='published';
    if not found then return jsonb_build_object('missing',true); end if;
  end if;
  if mode='review' then
    select jsonb_agg(t) into history from (
      select decision,item,at_time from skill_forum.decisions order by id desc limit 15
    ) t;
  end if;
  select coalesce(jsonb_agg(skill_forum.card(x.post,viewer,mode='review') order by x.pos),'[]'::jsonb) into items
  from (
    select p as post,row_number() over ranks as pos
    from skill_forum.posts p
    where (case
      when mode='review' then p.author is distinct from viewer and (p.state='pending' or
        (p.state='published' and exists(select 1 from skill_forum.flags where item=p.id and not resolved)))
      when mode='mine' then p.author=viewer and p.state<>'withdrawn'
      when mode='discussion' then p.parent=root.id and p.state='published'
      when mode='tutors' then p.parent is not null and p.state='published' and
        exists(select 1 from public.marketplace_tutor_applications where user_id=p.author and status='approved')
      else p.parent is null and p.state='published' and (mode<>'challenges' or p.style='challenge')
        and (mode<>'open' or not exists(select 1 from skill_forum.posts where parent=p.id and state='published'))
    end) and (p.parent is null or exists(select 1 from skill_forum.posts where id=p.parent and state='published'))
    and (coalesce(discipline,'')='' or p.subject=discipline)
    and (coalesce(term,'')='' or strpos(lower(p.title || ' ' || p.body),lower(term))>0)
    window ranks as (order by
      case when mode='review' then p.state='published' end desc,
      case when mode='discussion' then p.chosen end desc,
      case when mode in ('popular','discussion') then (select count(*) from skill_forum.votes where item=p.id) end desc,
      case when mode='review' then p.created end asc,
      case when mode='mine' then p.created else p.published end desc,p.id)
    order by pos limit 13 offset (page_no-1)*12
  ) x;
  return jsonb_build_object('signed',viewer is not null,'reviewer',reviewer,
    'thread',case when root.id is not null then skill_forum.card(root,viewer,false) end,
    'items',case when jsonb_array_length(items)>12 then items-12 else items end,
    'more',jsonb_array_length(items)>12, 'history',history);
end;
$$;
revoke all on function public.question_feed(text,uuid,text,text,int) from public,anon,authenticated;
grant execute on function public.question_feed(text,uuid,text,text,int) to anon,authenticated;

create function public.question_change(kind text, payload jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  target uuid;
  post skill_forum.posts;
  root skill_forum.posts;
  headline text:=btrim(coalesce(payload->>'title',''));
  content text:=btrim(coalesce(payload->>'body',''));
  field_name text:=coalesce(payload->>'subject','');
  category text:=coalesce(payload->>'style','');
  first_option text:=btrim(coalesce(payload->>'a',''));
  second_option text:=btrim(coalesce(payload->>'b',''));
  combined text;
  parent_id uuid;
  num integer;
begin
  if actor is null or not public.has_verified_marketplace_email()
     or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then
    raise exception 'Sign in required' using errcode='42501';
  end if;
  if kind is null or payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>15000
     then return 'invalid'; end if;

  -- Serialise changes by author. Repeated votes and reports are also protected by unique keys.
  insert into skill_forum.members(id) values(actor) on conflict (id) do nothing;
  update skill_forum.members set
    actions=case when since<=now()-interval '1 minute' then 1 else actions+1 end,
    since=case when since<=now()-interval '1 minute' then now() else since end
    where id=actor and (actions<45 or since<=now()-interval '1 minute');
  if not found then return 'slow'; end if;

  if kind<>'ask' then
    if coalesce(payload->>'id','')!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return 'invalid'; end if;
    target:=(payload->>'id')::uuid;
    select parent into parent_id from skill_forum.posts where id=target;
    if not found then return 'unavailable'; end if;
    -- Always lock the question first, including for concurrent accept or hide decisions.
    select * into root from skill_forum.posts where id=coalesce(parent_id,target) for update;
    select * into post from skill_forum.posts where id=target for update;
    if not found or (parent_id is not null and root.state<>'published') then return 'unavailable'; end if;
  end if;

  if kind in ('ask','answer') then
    if kind='answer' then
      if post.parent is not null or post.state<>'published' then return 'unavailable'; end if;
      if category not in ('explanation','counterexample','experiment') then return 'invalid'; end if;
      field_name:=post.subject;
      headline:='';
    else
      if field_name not in ('Mathematics','Programming','Science','English','Business','Design','Other')
        or category not in ('question','challenge') or char_length(headline) not between 12 and 150 then return 'invalid'; end if;
    end if;
    if category='challenge' then
      if char_length(first_option) not between 1 and 80 or char_length(second_option) not between 1 and 80
        or lower(first_option)=lower(second_option) then return 'options'; end if;
    else first_option:='';second_option:=''; end if;
    combined:=concat_ws(' ',headline,content,first_option,second_option);
    if char_length(content) not between 15 and 2200 or char_length(regexp_replace(content,'[[:space:]]','','g'))<10
      then return 'invalid'; end if;
    if combined ~* '(@|https?://|www[.]|([0-9][ .()+-]*){9}|[[:alnum:]_-]+[.](com|net|org|pk|io|edu)(/|[[:space:]]|$))'
      or combined ~ U&'[\202A-\202E\2066-\2069]' then return 'privacy'; end if;
    if exists(select 1 from skill_forum.posts where author=actor and state in ('pending','published')
       and parent is not distinct from target and
       (lower(body)=lower(content) or (kind='ask' and lower(title)=lower(headline)))) then return 'duplicate'; end if;
    select count(*) into num from skill_forum.posts where author=actor and created>now()-interval '24 hours'
      and (parent is null)=(kind='ask');
    if num>=(case when kind='ask' then 8 else 40 end) then return 'daily'; end if;
    insert into skill_forum.posts(author,parent,subject,title,body,style,a,b)
      values(actor,target,field_name,headline,content,category,first_option,second_option);
    return 'submitted';
  end if;

  if kind='withdraw' then
    if post.author is distinct from actor or post.state not in ('pending','published','declined') then return 'unavailable'; end if;
    update skill_forum.posts set state='withdrawn',chosen=false where id=target;
    return 'withdrawn';
  end if;

  if kind in ('publish','decline','hide','dismiss') then
    if coalesce(auth.jwt()->>'aal','')<>'aal2' or not public.is_marketplace_admin() or actor=post.author then return 'forbidden'; end if;
    if kind in ('publish','decline') and post.state='pending' then
      update skill_forum.posts set state=case kind when 'publish' then 'published' else 'declined' end,
        published=case when kind='publish' then now() end where id=target;
    elsif kind='hide' and post.state='published' then
      update skill_forum.posts set state='hidden',chosen=false where id=target;
    elsif kind='dismiss' and post.state='published' then
      update skill_forum.flags set resolved=true where item=target and not resolved;
      if not found then return 'unavailable'; end if;
    else return 'unavailable'; end if;
    insert into skill_forum.decisions(actor,item,decision) values(actor,target,kind);
    return 'reviewed';
  end if;

  if post.state<>'published' then return 'unavailable'; end if;
  if kind in ('accept','unaccept') then
    if post.parent is null or root.author is distinct from actor or post.author=actor then return 'forbidden'; end if;
    if kind='accept' then
      update skill_forum.posts set chosen=false where parent=root.id and chosen;
      update skill_forum.posts set chosen=true where id=target;
    else
      update skill_forum.posts set chosen=false where id=target;
    end if;
    return 'updated';
  end if;
  if post.author=actor then return 'forbidden'; end if;
  if kind='vote' then
    insert into skill_forum.votes values(target,actor) on conflict do nothing;
  elsif kind='unvote' then
    delete from skill_forum.votes where member=actor and item=target;
  elsif kind='predict' and post.style='challenge' and payload->>'pick' in ('a','b') then
    insert into skill_forum.predictions values(target,actor,payload->>'pick') on conflict do nothing;
    if not found then return 'already'; end if;
  elsif kind='report' and payload->>'reason' in ('Privacy','Abuse','Spam','Misleading') then
    insert into skill_forum.flags(item,member,reason) values(target,actor,payload->>'reason') on conflict do nothing;
    if not found then return 'already'; end if;
    return 'reported';
  else return 'invalid'; end if;
  return 'updated';
end;
$$;
revoke all on function public.question_change(text,jsonb) from public,anon,authenticated;
grant execute on function public.question_change(text,jsonb) to authenticated;
commit;
