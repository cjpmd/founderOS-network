-- Promoting events, and public figures for the impact page.
-- Adds the CfE programme's formats (Spark open sessions, Idea Surgeries,
-- Demo Day) and the July proposal's (competitions, business breakfasts,
-- masterclasses, Innovation Forums) as event types.

alter table public.events drop constraint if exists events_type_check;
alter table public.events add constraint events_type_check check (type in (
  'matching_night', 'founder_trek', 'showcase', 'workshop',
  'open_session', 'idea_surgery', 'masterclass', 'breakfast', 'demo_day', 'competition', 'innovation_forum'
));

alter table public.events
  -- A named recurring format, such as "Spark" or "Founders and joiners".
  add column if not exists series text not null default '' check (char_length(series) <= 60),
  -- Shown large at the top of the home page and events page.
  add column if not exists featured boolean not null default false,
  -- A key into src/config/photos.ts. Empty means the event type's default photo.
  add column if not exists image_key text not null default '' check (image_key ~ '^[a-z0-9-]{0,40}$'),
  -- For competitions and partner events that are entered elsewhere.
  add column if not exists external_url text not null default '' check (external_url = '' or external_url ~ '^https://'),
  add column if not exists host_university_id uuid references public.universities (id),
  add column if not exists registration_closes_at timestamptz,
  -- A recording or slides from a past event, for members.
  add column if not exists recording_url text not null default '' check (recording_url = '' or recording_url ~ '^https://');

create index if not exists events_upcoming on public.events (starts_at) where is_published;

-- Places left at an event, for anyone. Says nothing about who registered.
create or replace function public.event_places_left(p_event uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case when e.capacity is null then null
    else greatest(e.capacity - (select count(*) from public.event_registrations r
      where r.event_id = e.id and r.status = 'registered')::int, 0) end
  from public.events e where e.id = p_event and (e.is_published or public.is_admin());
$$;

-- Network-wide figures for the public impact page. Numbers from 1 to 4
-- come back as null, as everywhere else.
create or replace function public.public_counters()
returns table (metric text, value numeric)
language sql stable security definer set search_path = '' as $$
  with raw (ord, metric, value) as (
    values
      (1, 'universities', (select count(*) from public.universities where is_member)::numeric),
      (2, 'members', (select count(*) from public.profiles where membership_status = 'approved')::numeric),
      (3, 'ventures', (select count(*) from public.ventures)::numeric),
      (4, 'experts', (select count(*) from public.experts where status = 'approved')::numeric),
      (5, 'expert_hours', (select coalesce(round(sum(hours)), 0) from public.expert_hours)),
      (6, 'placements_completed', (select count(*) from public.placements where status = 'completed')::numeric),
      (7, 'upcoming_events', (select count(*) from public.events where is_published and starts_at > now())::numeric)
  )
  select metric, case when value > 0 and value < 5 and metric <> 'universities' then null else value end
  from raw order by ord;
$$;

revoke execute on function public.event_places_left(uuid) from public;
revoke execute on function public.public_counters() from public;
grant execute on function public.event_places_left(uuid) to anon, authenticated;
grant execute on function public.public_counters() to anon, authenticated;

-- Booking only while it's open: not after the deadline or the start, and never
-- for competitions, which are entered on the organiser's site.
create or replace function public.event_booking_open(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event and e.type <> 'competition' and e.starts_at > now()
      and (e.registration_closes_at is null or e.registration_closes_at > now())
  );
$$;
revoke execute on function public.event_booking_open(uuid) from public;
grant execute on function public.event_booking_open(uuid) to anon, authenticated;

drop policy registrations_member on public.event_registrations;
create policy registrations_member on public.event_registrations for insert to authenticated with check (
  user_id = auth.uid() and guest_email is null and public.can_register_for_event(event_id)
  and public.event_booking_open(event_id)
);
drop policy registrations_guest on public.event_registrations;
create policy registrations_guest on public.event_registrations for insert to anon with check (
  user_id is null and guest_email is not null
  and exists (select 1 from public.events e where e.id = event_id and e.is_published and 'public' = any (e.audiences))
  and public.event_booking_open(event_id)
);
