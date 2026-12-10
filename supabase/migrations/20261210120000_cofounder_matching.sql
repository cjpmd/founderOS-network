-- Co-founder matching, after Y Combinator's model: what you bring, what you
-- want, how much time you and a co-founder can give, where you are with an
-- idea, and which Requests for Startups interest you. Plus a check-in a week
-- after each accepted introduction, so we know whether people actually met.

alter table public.profiles add column if not exists skill_areas text[] not null default '{}';
alter table public.profiles add column if not exists wants_skill_areas text[] not null default '{}';
alter table public.profiles add column if not exists founder_stage text;
alter table public.profiles add column if not exists min_partner_hours int;
alter table public.profiles add column if not exists request_ids text[] not null default '{}';

alter table public.profiles drop constraint if exists profiles_skill_areas_valid;
alter table public.profiles add constraint profiles_skill_areas_valid check (
  skill_areas <@ array['product','design','engineering','sales_marketing','operations','research']::text[]
  and wants_skill_areas <@ array['product','design','engineering','sales_marketing','operations','research']::text[]
);
alter table public.profiles drop constraint if exists profiles_founder_stage_valid;
alter table public.profiles add constraint profiles_founder_stage_valid check (
  founder_stage is null or founder_stage in ('no_idea', 'exploring', 'idea', 'building')
);
alter table public.profiles drop constraint if exists profiles_min_partner_hours_valid;
alter table public.profiles add constraint profiles_min_partner_hours_valid check (
  min_partner_hours is null or min_partner_hours between 0 and 60
);
alter table public.profiles drop constraint if exists profiles_request_ids_len;
alter table public.profiles add constraint profiles_request_ids_len check (cardinality(request_ids) <= 12);

-- One check-in per person per introduction. Written only through record_intro_checkin.
create table if not exists public.intro_checkins (
  intro_id uuid not null references public.intro_requests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  outcome text not null check (outcome in ('met', 'not_yet', 'not_a_fit')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (intro_id, user_id)
);
alter table public.intro_checkins enable row level security;

drop policy if exists intro_checkins_read on public.intro_checkins;
create policy intro_checkins_read on public.intro_checkins for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create or replace function public.record_intro_checkin(p_intro uuid, p_outcome text) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.intro_requests;
begin
  if p_outcome not in ('met', 'not_yet', 'not_a_fit') then
    raise exception 'Unknown outcome.' using errcode = '22023';
  end if;
  select * into r from public.intro_requests where id = p_intro;
  if not found or r.status <> 'accepted' or auth.uid() not in (r.from_user, r.to_user) then
    raise exception 'Introduction not found.' using errcode = 'P0002';
  end if;
  insert into public.intro_checkins (intro_id, user_id, outcome)
  values (p_intro, auth.uid(), p_outcome)
  on conflict (intro_id, user_id) do update set outcome = excluded.outcome, updated_at = now();
end;
$$;
revoke execute on function public.record_intro_checkin(uuid, text) from public;
grant execute on function public.record_intro_checkin(uuid, text) to authenticated;

-- Network-wide figure for the impact page: share of check-ins that say "met".
-- Counts only, no personal data; hidden below five responses.
create or replace function public.intro_meeting_rate() returns table (responses int, met int)
language sql stable security definer set search_path = '' as $$
  select count(*)::int, count(*) filter (where outcome = 'met')::int
  from public.intro_checkins
  having count(*) >= 5;
$$;
revoke execute on function public.intro_meeting_rate() from public;
grant execute on function public.intro_meeting_rate() to anon, authenticated;
