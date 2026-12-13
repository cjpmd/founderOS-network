-- Give back: pro bono help from professionals (mostly alumni, not only) and
-- the organisations they work for. Builds on the skills exchange: every giver
-- is an approved expert, and every offer is a specific, bookable thing.
--
-- Shape borrowed from the MIT Venture Mentoring Service and university office
-- hours: screened givers, a code of conduct (no selling, no investing in
-- ventures you advise, confidentiality), capacity set by the giver, and hours
-- logged so givers and their organisations can see what they've given.
--
-- Writes go through security-definer functions so statuses can't be set by
-- the giver or the founder directly; tables only have read policies.

-- ---------------------------------------------------------------------------
-- Givers: alumni details on the expert record
-- ---------------------------------------------------------------------------
alter table public.experts
  add column if not exists alumni_university_id uuid references public.universities (id),
  add column if not exists graduation_year int check (graduation_year between 1950 and 2100),
  add column if not exists job_title text not null default '' check (char_length(job_title) <= 120),  -- PD
  add column if not exists show_on_wall boolean not null default false;

-- ---------------------------------------------------------------------------
-- Supporting organisations (law firms, accountants, consultancies...)
-- ---------------------------------------------------------------------------
create table public.supporter_orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  website text not null default '' check (char_length(website) <= 200),
  sector text not null check (sector in ('legal', 'accounting', 'finance', 'consulting', 'technology', 'design_marketing', 'property', 'other')),
  pledge_hours_per_year int not null default 0 check (pledge_hours_per_year between 0 and 2000),
  pledge_note text not null default '' check (char_length(pledge_note) <= 600),
  alumni_led boolean not null default false,
  contact_expert_id uuid not null references public.experts (id) on delete cascade,
  show_on_wall boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paused', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger supporter_orgs_touch before update on public.supporter_orgs
  for each row execute function public.touch_updated_at();

alter table public.experts
  add column if not exists supporter_org_id uuid references public.supporter_orgs (id) on delete set null;

-- Givers edit their own expert record, but status and organisation only change
-- through the network team or the functions below.
create or replace function public.guard_expert_updates() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if new.status is distinct from old.status then
      raise exception 'Expert approval is done by the network team.' using errcode = '42501';
    end if;
    if new.supporter_org_id is distinct from old.supporter_org_id then
      raise exception 'Join an organisation through its invitation link.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create or replace function public.guard_expert_inserts_org() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() and new.supporter_org_id is not null then
    new.supporter_org_id := null;
  end if;
  return new;
end;
$$;
create trigger experts_org_guard before insert on public.experts
  for each row execute function public.guard_expert_inserts_org();

-- ---------------------------------------------------------------------------
-- Offers: a specific thing a giver will do, with places each term
-- ---------------------------------------------------------------------------
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.experts (id) on delete cascade,
  supporter_org_id uuid references public.supporter_orgs (id) on delete set null,
  kind text not null check (kind in ('office_hours', 'mentoring', 'masterclass', 'pro_bono', 'clinic')),
  title text not null check (char_length(title) between 4 and 120),
  description text not null check (char_length(description) between 20 and 1500),
  pillar text not null check (pillar in ('legal_ip', 'finance_funding', 'project_management', 'hr_operations', 'commercialisation_design')),
  stages text[] not null default '{}' check (stages <@ array['spark', 'foundation', 'scale']),
  format text not null default 'online' check (format in ('online', 'in_person', 'either')),
  location text not null default '' check (char_length(location) <= 120),
  session_length text not null default '' check (char_length(session_length) <= 60),
  places_per_term int not null default 3 check (places_per_term between 1 and 50),
  status text not null default 'pending' check (status in ('pending', 'live', 'paused', 'ended', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index offers_live on public.offers (kind, pillar) where status = 'live';
create index offers_expert on public.offers (expert_id);
create trigger offers_touch before update on public.offers
  for each row execute function public.touch_updated_at();

create table public.offer_requests (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  venture_id uuid references public.ventures (id) on delete set null,
  requested_by uuid not null references auth.users (id) on delete cascade,
  note text not null check (char_length(note) between 10 and 1000),                -- PD
  status text not null default 'requested' check (status in ('requested', 'accepted', 'declined', 'done', 'withdrawn')),
  giver_note text not null default '' check (char_length(giver_note) <= 600),
  hours numeric(5, 2) check (hours > 0 and hours <= 40),
  founder_rating int check (founder_rating between 1 and 5),
  founder_feedback text not null default '' check (char_length(founder_feedback) <= 1000),  -- PD
  decided_at timestamptz,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index offer_requests_offer on public.offer_requests (offer_id, status);
create index offer_requests_requester on public.offer_requests (requested_by);
create trigger offer_requests_touch before update on public.offer_requests
  for each row execute function public.touch_updated_at();

alter table public.expert_hours
  add column if not exists offer_request_id uuid references public.offer_requests (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Row-level security: reads only. All writes go through the functions below.
-- ---------------------------------------------------------------------------
alter table public.supporter_orgs enable row level security;
alter table public.offers enable row level security;
alter table public.offer_requests enable row level security;
grant select on public.supporter_orgs, public.offers, public.offer_requests to authenticated;

create or replace function public.my_expert_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.experts where user_id = auth.uid();
$$;
revoke execute on function public.my_expert_id() from public, anon;
grant execute on function public.my_expert_id() to authenticated;

create policy supporter_orgs_read on public.supporter_orgs for select to authenticated using (
  public.is_admin() or status = 'approved'
  or contact_expert_id = public.my_expert_id()
  or id = (select x.supporter_org_id from public.experts x where x.user_id = auth.uid())
);

create policy offers_read on public.offers for select to authenticated using (
  public.is_admin() or status = 'live' or expert_id = public.my_expert_id()
);

create policy offer_requests_read on public.offer_requests for select to authenticated using (
  public.is_admin() or requested_by = auth.uid()
  or (venture_id is not null and public.is_venture_member(venture_id))
  or exists (select 1 from public.offers o where o.id = offer_id and o.expert_id = public.my_expert_id())
);

-- Places taken this term: anything requested, accepted or done since the term began.
-- Terms: 1 Sep, 1 Jan and 1 May.
create or replace function public.term_start(p_at timestamptz default now()) returns timestamptz
language sql immutable set search_path = '' as $$
  select case
    when extract(month from p_at) >= 9 then make_timestamptz(extract(year from p_at)::int, 9, 1, 0, 0, 0, 'Europe/London')
    when extract(month from p_at) >= 5 then make_timestamptz(extract(year from p_at)::int, 5, 1, 0, 0, 0, 'Europe/London')
    else make_timestamptz(extract(year from p_at)::int, 1, 1, 0, 0, 0, 'Europe/London')
  end;
$$;

create or replace function public.offer_places_left(p_offer uuid) returns int
language sql stable security definer set search_path = '' as $$
  select greatest(o.places_per_term - (
    select count(*) from public.offer_requests r
    where r.offer_id = o.id and r.status in ('requested', 'accepted', 'done') and r.created_at >= public.term_start()
  ), 0)::int
  from public.offers o where o.id = p_offer;
$$;
grant execute on function public.offer_places_left(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public directory and supporters wall (anyone can read)
-- ---------------------------------------------------------------------------
create or replace function public.public_offers(p_id uuid default null)
returns table (
  id uuid, kind text, title text, description text, pillar text, stages text[], format text, location text,
  session_length text, places_per_term int, places_left int, giver_name text, giver_title text,
  organisation text, alumni_of text, graduation_year int, org_name text
)
language sql stable security definer set search_path = '' as $$
  select o.id, o.kind, o.title, o.description, o.pillar, o.stages, o.format, o.location,
    o.session_length, o.places_per_term, public.offer_places_left(o.id),
    case when x.show_on_wall then nullif(p.display_name, '') end,
    case when x.show_on_wall then nullif(x.job_title, '') end,
    x.organisation, au.short_name, case when x.show_on_wall then x.graduation_year end,
    so.name
  from public.offers o
  join public.experts x on x.id = o.expert_id and x.status = 'approved'
  left join public.profiles p on p.user_id = x.user_id
  left join public.universities au on au.id = x.alumni_university_id
  left join public.supporter_orgs so on so.id = o.supporter_org_id and so.status = 'approved'
  where o.status = 'live' and (p_id is null or o.id = p_id)
  order by o.created_at desc;
$$;
revoke execute on function public.public_offers(uuid) from public;
grant execute on function public.public_offers(uuid) to anon, authenticated;

create or replace function public.public_supporters()
returns table (kind text, name text, detail text, hours numeric)
language sql stable security definer set search_path = '' as $$
  select 'organisation', so.name,
    case so.sector
      when 'legal' then 'Legal' when 'accounting' then 'Accounting' when 'finance' then 'Finance'
      when 'consulting' then 'Consulting' when 'technology' then 'Technology'
      when 'design_marketing' then 'Design and marketing' when 'property' then 'Property' else 'Other' end
      || case when so.alumni_led then ' · alumni-led' else '' end,
    coalesce((select sum(h.hours) from public.expert_hours h join public.experts x on x.id = h.expert_id
      where x.supporter_org_id = so.id), 0)
  from public.supporter_orgs so
  where so.status = 'approved' and so.show_on_wall
  union all
  select 'person', p.display_name,
    concat_ws(' · ', nullif(x.job_title, ''), nullif(x.organisation, ''),
      case when u.short_name is not null then u.short_name || coalesce(' ' || x.graduation_year, '') end),
    coalesce((select sum(h.hours) from public.expert_hours h where h.expert_id = x.id), 0)
  from public.experts x join public.profiles p on p.user_id = x.user_id
  left join public.universities u on u.id = x.alumni_university_id
  where x.status = 'approved' and x.show_on_wall and p.display_name <> ''
  order by 1, 2;
$$;
revoke execute on function public.public_supporters() from public;
grant execute on function public.public_supporters() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Givers: pledge an organisation, save offers
-- ---------------------------------------------------------------------------
create or replace function public.pledge_organisation(
  p_name text, p_website text, p_sector text, p_hours int, p_note text, p_alumni_led boolean, p_show boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare x public.experts; v_id uuid;
begin
  select * into x from public.experts where user_id = auth.uid();
  if not found then
    raise exception 'Join as an expert first.' using errcode = '42501';
  end if;
  if x.supporter_org_id is not null then
    update public.supporter_orgs set name = p_name, website = coalesce(p_website, ''), sector = p_sector,
      pledge_hours_per_year = p_hours, pledge_note = coalesce(p_note, ''), alumni_led = p_alumni_led, show_on_wall = p_show
    where id = x.supporter_org_id and contact_expert_id = x.id
    returning id into v_id;
    if v_id is null then
      raise exception 'Only your organisation''s contact can change its pledge.' using errcode = '42501';
    end if;
    return v_id;
  end if;
  insert into public.supporter_orgs (name, website, sector, pledge_hours_per_year, pledge_note, alumni_led, contact_expert_id, show_on_wall)
  values (p_name, coalesce(p_website, ''), p_sector, p_hours, coalesce(p_note, ''), p_alumni_led, x.id, p_show)
  returning id into v_id;
  update public.experts set supporter_org_id = v_id where id = x.id;
  perform public.log_action('supporter_org.pledged', 'supporter_org', v_id::text);
  return v_id;
end;
$$;

create or replace function public.save_offer(
  p_id uuid, p_kind text, p_title text, p_description text, p_pillar text, p_stages text[], p_format text,
  p_location text, p_session_length text, p_places int, p_for_org boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare x public.experts; v_id uuid; v_org uuid;
begin
  select * into x from public.experts where user_id = auth.uid();
  if not found then
    raise exception 'Join as an expert first.' using errcode = '42501';
  end if;
  v_org := case when p_for_org then x.supporter_org_id end;
  if p_id is null then
    -- A giver's first offers are checked by the network team; once one is live, new ones go live straight away.
    insert into public.offers (expert_id, supporter_org_id, kind, title, description, pillar, stages, format, location, session_length, places_per_term, status)
    values (x.id, v_org, p_kind, p_title, p_description, p_pillar, coalesce(p_stages, '{}'), p_format, coalesce(p_location, ''),
      coalesce(p_session_length, ''), p_places,
      case when x.status = 'approved' and exists (select 1 from public.offers o where o.expert_id = x.id and o.status in ('live', 'paused', 'ended'))
        then 'live' else 'pending' end)
    returning id into v_id;
    perform public.log_action('offer.created', 'offer', v_id::text);
  else
    update public.offers set kind = p_kind, title = p_title, description = p_description, pillar = p_pillar,
      stages = coalesce(p_stages, '{}'), format = p_format, location = coalesce(p_location, ''),
      session_length = coalesce(p_session_length, ''), places_per_term = p_places, supporter_org_id = v_org
    where id = p_id and expert_id = x.id and status <> 'declined'
    returning id into v_id;
    if v_id is null then
      raise exception 'Offer not found.' using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

-- The giver (or the network team) can pause, resume or end a live offer.
create or replace function public.set_offer_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('live', 'paused', 'ended') then
    raise exception 'Choose live, paused or ended.' using errcode = '22023';
  end if;
  update public.offers set status = p_status
  where id = p_id and (expert_id = public.my_expert_id() or public.is_admin()) and status in ('live', 'paused');
  if not found then
    raise exception 'Only live or paused offers can be changed.' using errcode = 'P0002';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Founders: request help, withdraw, give feedback
-- ---------------------------------------------------------------------------
create or replace function public.request_offer(p_offer uuid, p_venture uuid, p_note text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare o public.offers; v_id uuid; v_giver uuid;
begin
  if not public.is_member() then
    raise exception 'Only network members can request help.' using errcode = '42501';
  end if;
  select * into o from public.offers where id = p_offer and status = 'live';
  if not found then
    raise exception 'This offer isn''t open.' using errcode = 'P0002';
  end if;
  select user_id into v_giver from public.experts where id = o.expert_id;
  if v_giver = auth.uid() then
    raise exception 'You can''t request your own offer.' using errcode = '22023';
  end if;
  if p_venture is not null and not public.is_venture_member(p_venture) then
    raise exception 'You''re not on that venture''s team.' using errcode = '42501';
  end if;
  if exists (select 1 from public.offer_requests where offer_id = p_offer and requested_by = auth.uid() and status in ('requested', 'accepted')) then
    raise exception 'You''ve already asked for this one.' using errcode = '23505';
  end if;
  if public.offer_places_left(p_offer) < 1 then
    raise exception 'No places left this term. Try another offer, or ask the Centre for Entrepreneurship.' using errcode = 'P0001';
  end if;
  insert into public.offer_requests (offer_id, venture_id, requested_by, note)
  values (p_offer, p_venture, auth.uid(), p_note) returning id into v_id;
  perform public.enqueue_email(public.user_email(v_giver), 'A founder has asked for your help', 'offer_requested',
    format('Someone has asked about "%s". Accept or decline it in the members area under Give back. Please reply within a week.', o.title));
  perform public.log_action('offer_request.created', 'offer_request', v_id::text);
  return v_id;
end;
$$;

create or replace function public.withdraw_offer_request(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.offer_requests set status = 'withdrawn'
  where id = p_id and requested_by = auth.uid() and status in ('requested', 'accepted');
  if not found then
    raise exception 'Request not found.' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.rate_offer_request(p_id uuid, p_rating int, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.offer_requests set founder_rating = p_rating, founder_feedback = coalesce(p_feedback, '')
  where id = p_id and requested_by = auth.uid() and status = 'done';
  if not found then
    raise exception 'You can give feedback once the help is marked done.' using errcode = 'P0002';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Givers: accept, decline, mark done (logs the hours)
-- ---------------------------------------------------------------------------
create or replace function public.respond_offer_request(p_id uuid, p_accept boolean, p_note text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare r public.offer_requests; o public.offers;
begin
  select r2.* into r from public.offer_requests r2
  join public.offers o2 on o2.id = r2.offer_id
  where r2.id = p_id and o2.expert_id = public.my_expert_id() and r2.status = 'requested';
  if not found then
    raise exception 'Request not found.' using errcode = 'P0002';
  end if;
  select * into o from public.offers where id = r.offer_id;
  update public.offer_requests set status = case when p_accept then 'accepted' else 'declined' end,
    giver_note = coalesce(p_note, ''), decided_at = now()
  where id = p_id;
  perform public.enqueue_email(public.user_email(r.requested_by),
    case when p_accept then 'Good news: your request was accepted' else 'About your request for help' end,
    'offer_decided',
    case when p_accept
      then format('Your request for "%s" was accepted. You can now see the giver''s contact details in the members area under Free help.', o.title)
      else format('The giver can''t take on your request for "%s" this time. Try another offer, or ask the Centre for Entrepreneurship to find someone.', o.title) end);
  perform public.log_action(case when p_accept then 'offer_request.accepted' else 'offer_request.declined' end, 'offer_request', p_id::text);
end;
$$;

create or replace function public.complete_offer_request(p_id uuid, p_hours numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.offer_requests; x public.experts; v_receiver uuid;
begin
  if p_hours is null or p_hours <= 0 or p_hours > 40 then
    raise exception 'Log between half an hour and 40 hours.' using errcode = '22023';
  end if;
  select r2.* into r from public.offer_requests r2
  join public.offers o2 on o2.id = r2.offer_id
  where r2.id = p_id and o2.expert_id = public.my_expert_id() and r2.status = 'accepted';
  if not found then
    raise exception 'Only accepted requests can be marked done.' using errcode = 'P0002';
  end if;
  select * into x from public.experts where user_id = auth.uid();
  select university_id into v_receiver from public.profiles where user_id = r.requested_by;
  update public.offer_requests set status = 'done', hours = p_hours, done_at = now() where id = p_id;
  insert into public.expert_hours (expert_id, offer_request_id, hours, giver_university_id, receiver_university_id)
  values (x.id, p_id, p_hours, coalesce(x.university_id, x.alumni_university_id), v_receiver);
  perform public.enqueue_email(public.user_email(r.requested_by), 'How was it?', 'offer_done',
    'Your giver has marked their help as done. Tell us how it went in the members area under Free help: it takes a minute and helps us thank them properly.');
  perform public.log_action('offer_request.done', 'offer_request', p_id::text, jsonb_build_object('hours', p_hours));
end;
$$;

-- ---------------------------------------------------------------------------
-- Network team: approve organisations and first offers
-- ---------------------------------------------------------------------------
create or replace function public.decide_offer(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.offers; v_user uuid;
begin
  if not public.is_admin() then
    raise exception 'Offers are checked by the network team.' using errcode = '42501';
  end if;
  update public.offers set status = case when p_approve then 'live' else 'declined' end
  where id = p_id and status = 'pending' returning * into o;
  if not found then
    raise exception 'Offer not found or already decided.' using errcode = 'P0002';
  end if;
  select user_id into v_user from public.experts where id = o.expert_id;
  perform public.enqueue_email(public.user_email(v_user),
    case when p_approve then 'Your offer is live' else 'About your offer' end, 'offer_checked',
    case when p_approve then format('"%s" is now listed for founders. Thank you.', o.title)
      else format('We couldn''t list "%s" this time. Reply to this email if you''d like to talk about it.', o.title) end);
  perform public.log_action(case when p_approve then 'offer.approved' else 'offer.declined' end, 'offer', p_id::text);
end;
$$;

create or replace function public.decide_supporter_org(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.supporter_orgs; v_user uuid;
begin
  if not public.is_admin() then
    raise exception 'Organisations are checked by the network team.' using errcode = '42501';
  end if;
  update public.supporter_orgs set status = case when p_approve then 'approved' else 'declined' end
  where id = p_id and status = 'pending' returning * into s;
  if not found then
    raise exception 'Organisation not found or already decided.' using errcode = 'P0002';
  end if;
  select user_id into v_user from public.experts where id = s.contact_expert_id;
  perform public.enqueue_email(public.user_email(v_user),
    case when p_approve then format('%s is now a supporting organisation', s.name) else 'About your organisation''s pledge' end,
    'supporter_org_checked',
    case when p_approve then 'Thank you. Colleagues can now add offers on your organisation''s behalf, and you''ll get a summary of hours given each term.'
      else 'We couldn''t confirm the pledge this time. Reply to this email if you''d like to talk about it.' end);
  perform public.log_action(case when p_approve then 'supporter_org.approved' else 'supporter_org.declined' end, 'supporter_org', p_id::text);
end;
$$;

-- Colleagues join their organisation by its id (the contact shares a link).
create or replace function public.join_supporter_org(p_org uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.supporter_orgs where id = p_org and status = 'approved') then
    raise exception 'Organisation not found.' using errcode = 'P0002';
  end if;
  update public.experts set supporter_org_id = p_org where user_id = auth.uid();
  if not found then
    raise exception 'Join as an expert first.' using errcode = '42501';
  end if;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'pledge_organisation(text, text, text, int, text, boolean, boolean)',
    'save_offer(uuid, text, text, text, text, text[], text, text, text, int, boolean)',
    'set_offer_status(uuid, text)', 'request_offer(uuid, uuid, text)', 'withdraw_offer_request(uuid)',
    'rate_offer_request(uuid, int, text)', 'respond_offer_request(uuid, boolean, text)',
    'complete_offer_request(uuid, numeric)', 'decide_offer(uuid, boolean)', 'decide_supporter_org(uuid, boolean)',
    'join_supporter_org(uuid)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Contact details: once a giver accepts, giver and founder can see each other's email
-- ---------------------------------------------------------------------------
create or replace function public.expert_connected(p_a uuid, p_b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.expert_requests r
    join public.experts x on x.id = r.assigned_expert_id
    join public.venture_members vm on vm.venture_id = r.venture_id
    where r.status in ('assigned', 'done')
      and ((x.user_id = p_a and vm.user_id = p_b) or (x.user_id = p_b and vm.user_id = p_a))
  ) or exists (
    select 1 from public.offer_requests r
    join public.offers o on o.id = r.offer_id
    join public.experts x on x.id = o.expert_id
    where r.status in ('accepted', 'done')
      and ((x.user_id = p_a and r.requested_by = p_b) or (x.user_id = p_b and r.requested_by = p_a))
  );
$$;
revoke execute on function public.expert_connected(uuid, uuid) from public, anon, authenticated;
