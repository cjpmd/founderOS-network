-- Founder Network: core schema.
-- Personal data columns are marked "PD". Row-level security is enabled in a
-- later migration; nothing here is readable until those policies exist.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Universities and people
-- ---------------------------------------------------------------------------
create table public.universities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text not null,
  staff_domains text[] not null default '{}',
  student_domains text[] not null default '{}',
  is_member boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',                                     -- PD
  university_id uuid references public.universities (id),
  affiliation text not null check (affiliation in ('student', 'staff', 'graduate', 'partner')),
  membership_status text not null default 'pending'
    check (membership_status in ('approved', 'pending', 'not_member', 'suspended')),
  graduation_year int,
  course_or_role text not null default '',                                   -- PD
  bio text not null default '',                                              -- PD
  links jsonb not null default '{}'::jsonb,                                  -- PD
  skills text[] not null default '{}',
  looking_for text not null default 'none'
    check (looking_for in ('co_founder', 'join_venture', 'early_hire', 'internship', 'none')),
  sectors text[] not null default '{}',
  hours_per_week int check (hours_per_week between 0 and 60),
  visible_in_browse boolean not null default false,
  adult_confirmed_at timestamptz,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('expert', 'academic', 'university_admin', 'admin', 'funder_partner')),
  university_id uuid references public.universities (id),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'revoked')),
  note text not null default '',
  approved_by uuid references auth.users (id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- One request per user, role and university (null university counts as one value).
create unique index user_roles_unique on public.user_roles
  (user_id, role, coalesce(university_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- ---------------------------------------------------------------------------
-- Ventures, co-founders and roles board
-- ---------------------------------------------------------------------------
create table public.ventures (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  one_liner text not null default '',
  university_id uuid references public.universities (id),
  stage text not null default 'idea' check (stage in ('idea', 'validating', 'building', 'launched', 'trading')),
  is_staff_venture boolean not null default false,
  ip_check_cleared boolean not null default false,
  ip_checked_by uuid references auth.users (id),
  ip_checked_at timestamptz,
  owner_user_id uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.venture_members (
  venture_id uuid not null references public.ventures (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role_title text not null default '',
  created_at timestamptz not null default now(),
  primary key (venture_id, user_id)
);

create table public.intro_requests (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 600),            -- PD
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'expired')),
  responded_at timestamptz,
  expires_at timestamptz not null default now() + interval '21 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (from_user <> to_user)
);
create unique index intro_requests_one_open on public.intro_requests (from_user, to_user)
  where status = 'pending';

create table public.trial_sprints (
  id uuid primary key default gen_random_uuid(),
  member_ids uuid[] not null check (cardinality(member_ids) between 2 and 4),
  event_id uuid,
  starts_on date not null,
  ends_on date not null,
  outcome text not null default 'pending' check (outcome in ('pending', 'continuing', 'stopped')),
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on > starts_on and ends_on <= starts_on + 35)
);

create table public.roles_posts (
  id uuid primary key default gen_random_uuid(),
  venture_id uuid not null references public.ventures (id) on delete cascade,
  title text not null,
  description text not null default '',
  type text not null check (type in ('co_founder', 'early_hire', 'internship', 'project')),
  commitment text not null default '',
  pay text not null check (pay in ('paid', 'unpaid', 'equity')),
  skills text[] not null default '{}',
  closes_on date,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.role_applications (
  id uuid primary key default gen_random_uuid(),
  role_post_id uuid not null references public.roles_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 1000),           -- PD
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (role_post_id, user_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('profile', 'role_post', 'brief', 'story')),
  target_id uuid not null,
  reason text not null,
  reported_by uuid not null references auth.users (id) on delete cascade,
  status text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Credit-bearing projects and placements
-- ---------------------------------------------------------------------------
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities (id),
  code text not null,
  title text not null,
  credits int not null check (credits > 0),
  level text not null check (level in ('UG1', 'UG2', 'UG3', 'UG4', 'PG')),
  semester text not null default '',
  starts_on date not null,
  ends_on date not null,
  student_hours int not null check (student_hours > 0),
  assessment_type text not null
    check (assessment_type in ('report', 'consultancy', 'design_output', 'reflective_log', 'software', 'other')),
  learning_outcomes text[] not null default '{}',
  skills_students_bring text[] not null default '{}',
  places int not null default 1 check (places >= 0),
  allow_cross_university boolean not null default false,
  allocation_mode text not null default 'leader_allocates'
    check (allocation_mode in ('student_applies', 'leader_allocates')),
  owner_academic_id uuid references auth.users (id),
  is_example boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on > starts_on)
);

create table public.module_enrolments (
  module_id uuid not null references public.modules (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,        -- PD
  confirmed_by_academic boolean not null default false,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (module_id, user_id)
);

create table public.briefs (
  id uuid primary key default gen_random_uuid(),
  venture_id uuid not null references public.ventures (id) on delete cascade,
  title text not null,
  problem text not null default '',
  deliverable text not null default '',
  brief_type text not null check (brief_type in (
    'financial_model', 'market_sizing', 'legal_research', 'brand_ux', 'software_prototype',
    'regulatory_pathway', 'consultancy_report', 'internship', 'other')),
  skills text[] not null default '{}',
  min_level text not null default 'UG1' check (min_level in ('UG1', 'UG2', 'UG3', 'UG4', 'PG')),
  hours int not null check (hours > 0),
  window_start date not null,
  window_end date not null,
  confidentiality text not null default 'members' check (confidentiality in ('open', 'members', 'nda')),
  contact_user_id uuid not null references auth.users (id),
  ip_position text not null default 'default_licence' check (ip_position in ('default_licence', 'other')),
  ip_position_note text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'awaiting_ip_check', 'open', 'placed', 'closed')),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (window_end > window_start)
);

create table public.match_suggestions (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid not null references public.briefs (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  score int not null check (score between 0 and 100),
  reasons text[] not null default '{}',
  status text not null default 'suggested' check (status in ('suggested', 'dismissed', 'approved')),
  decided_by uuid references auth.users (id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brief_id, module_id)
);

create table public.placements (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid not null references public.briefs (id) on delete cascade,
  module_id uuid not null references public.modules (id),
  student_user_id uuid not null references auth.users (id) on delete cascade,
  academic_id uuid references auth.users (id),
  status text not null default 'proposed'
    check (status in ('proposed', 'approved', 'agreement_pending', 'live', 'completed', 'withdrawn')),
  approved_at timestamptz,
  completed_at timestamptz,
  flagged boolean not null default false,
  flag_reason text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (brief_id, student_user_id)
);

create table public.placement_agreements (
  placement_id uuid primary key references public.placements (id) on delete cascade,
  template_version text not null,
  body_snapshot text not null,
  accepted_by_student_at timestamptz,
  accepted_by_venture_at timestamptz,
  accepted_by_academic_at timestamptz,
  on_site boolean not null default false,
  safety_checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.placement_checkins (
  id uuid primary key default gen_random_uuid(),
  placement_id uuid not null references public.placements (id) on delete cascade,
  stage text not null check (stage in ('start', 'mid', 'end')),
  by_role text not null check (by_role in ('student', 'venture')),
  submitted_by uuid not null references auth.users (id),
  responses jsonb not null default '{}'::jsonb,                              -- PD
  submitted_at timestamptz not null default now(),
  unique (placement_id, stage, by_role)
);

create table public.placement_feedback (
  placement_id uuid primary key references public.placements (id) on delete cascade,
  founder_rating int not null check (founder_rating between 1 and 5),
  comments text not null default '',
  submitted_by uuid not null references auth.users (id),
  submitted_at timestamptz not null default now()
);
comment on table public.placement_feedback is
  'Founder feedback that informs, but is never, the academic grade.';

create table public.credentials (
  id uuid primary key default gen_random_uuid(),
  placement_id uuid not null references public.placements (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  credential_key text not null check (credential_key in (
    'startup_financial_analysis', 'market_research', 'legal_research',
    'design_thinking', 'startup_consulting', 'entrepreneurship_placement')),
  claimed_at timestamptz not null default now(),
  exported_at timestamptz,
  unique (placement_id, credential_key)
);

-- ---------------------------------------------------------------------------
-- Skills exchange
-- ---------------------------------------------------------------------------
create table public.experts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  organisation text not null default '',                                     -- PD
  university_id uuid references public.universities (id),
  expertise_tags text[] not null default '{}',
  hours_per_term int not null default 0 check (hours_per_term >= 0),
  formats text[] not null default '{}',
  coi_declaration text not null default '',                                  -- PD
  coi_confirmed boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paused', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expert_requests (
  id uuid primary key default gen_random_uuid(),
  venture_id uuid not null references public.ventures (id) on delete cascade,
  requested_by uuid not null references auth.users (id),
  need text not null,
  pillar text not null check (pillar in ('legal_ip', 'finance_funding', 'project_management', 'hr_operations', 'commercialisation_design')),
  status text not null default 'open' check (status in ('open', 'assigned', 'done', 'closed')),
  assigned_expert_id uuid references public.experts (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expert_hours (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.experts (id) on delete cascade,
  request_id uuid references public.expert_requests (id) on delete set null,
  hours numeric(5, 2) not null check (hours > 0 and hours <= 40),
  giver_university_id uuid references public.universities (id),
  receiver_university_id uuid references public.universities (id),
  logged_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Events, stories, funders, support, ops
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('matching_night', 'founder_trek', 'showcase', 'workshop')),
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text not null default '',
  capacity int check (capacity > 0),
  audiences text[] not null default '{members}',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.trial_sprints
  add constraint trial_sprints_event_fk foreign key (event_id) references public.events (id) on delete set null;

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  guest_name text,                                                           -- PD
  guest_email text,                                                          -- PD
  status text not null default 'registered' check (status in ('registered', 'waitlist', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or guest_email is not null)
);
create unique index event_registrations_user on public.event_registrations (event_id, user_id)
  where user_id is not null;

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  type text not null check (type in ('episode', 'clip', 'written')),
  venture_id uuid references public.ventures (id) on delete set null,
  youtube_id text,
  captions_confirmed boolean not null default false,
  transcript text not null default '',
  summary text not null default '',
  body text not null default '',
  tags text[] not null default '{}',
  founder_signoff boolean not null default false,
  founder_signoff_by uuid references auth.users (id),
  founder_signoff_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'ready', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.funder_interest (
  id uuid primary key default gen_random_uuid(),
  name text not null,                                                        -- PD
  organisation text not null,
  email text not null,                                                       -- PD
  type text not null check (type in ('angel', 'vc', 'fund', 'corporate', 'other')),
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.support_referrals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  venture_id uuid references public.ventures (id) on delete set null,
  need text not null,                                                        -- PD
  routed_to text not null default '',
  status text not null default 'new' check (status in ('new', 'routed', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.outbox (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,                                                    -- PD
  subject text not null,
  template text not null,
  body text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
comment on table public.outbox is 'Mocked emails. Nothing here is ever sent during development.';

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array[
    'universities', 'profiles', 'user_roles', 'ventures', 'intro_requests', 'trial_sprints',
    'roles_posts', 'role_applications', 'reports', 'modules', 'briefs', 'match_suggestions',
    'placements', 'placement_agreements', 'experts', 'expert_requests', 'events',
    'event_registrations', 'stories', 'funder_interest', 'support_referrals'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.touch_updated_at()',
      t || '_touch', t);
  end loop;
end;
$$;

-- Helpful indexes
create index on public.profiles (university_id);
create index on public.user_roles (user_id) where status = 'approved';
create index on public.venture_members (user_id);
create index on public.intro_requests (to_user, status);
create index on public.intro_requests (from_user, created_at);
create index on public.roles_posts (venture_id);
create index on public.modules (university_id);
create index on public.module_enrolments (user_id);
create index on public.briefs (venture_id);
create index on public.match_suggestions (module_id, status);
create index on public.placements (module_id);
create index on public.placements (student_user_id);
create index on public.event_registrations (event_id);
