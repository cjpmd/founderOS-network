-- Public boards, so co-founder recruitment and projects for credit can be
-- promoted like job ads. Nothing personal is published:
--   roles: only approved posts whose founders chose to show them publicly;
--   briefs: only approved, open briefs the founder marked "open" (not members-only or NDA);
--   modules: catalogue details only, never the module leader or students.

alter table public.roles_posts add column if not exists show_publicly boolean not null default false;

create or replace function public.public_roles(p_id uuid default null)
returns table (
  id uuid, title text, description text, type text, commitment text, pay text, skills text[], closes_on date,
  created_at timestamptz, venture_name text, venture_one_liner text, venture_stage text, university text
)
language sql stable security definer set search_path = '' as $$
  select r.id, r.title, r.description, r.type, r.commitment, r.pay, r.skills, r.closes_on, r.created_at,
    v.name, v.one_liner, v.stage, u.short_name
  from public.roles_posts r
  join public.ventures v on v.id = r.venture_id
  left join public.universities u on u.id = v.university_id
  where r.moderation_status = 'approved' and r.show_publicly
    and (r.closes_on is null or r.closes_on >= current_date)
    and (p_id is null or r.id = p_id)
  order by r.created_at desc;
$$;

create or replace function public.public_briefs(p_id uuid default null)
returns table (
  id uuid, title text, problem text, deliverable text, brief_type text, skills text[], min_level text, hours int,
  window_start date, window_end date, venture_name text, venture_one_liner text, university text
)
language sql stable security definer set search_path = '' as $$
  select b.id, b.title, b.problem, b.deliverable, b.brief_type, b.skills, b.min_level, b.hours,
    b.window_start, b.window_end, v.name, v.one_liner, u.short_name
  from public.briefs b
  join public.ventures v on v.id = b.venture_id
  left join public.universities u on u.id = v.university_id
  where b.moderation_status = 'approved' and b.status = 'open' and b.confidentiality = 'open'
    and b.window_end >= current_date
    and (p_id is null or b.id = p_id)
  order by b.window_start;
$$;

create or replace function public.public_modules()
returns table (
  id uuid, code text, title text, university text, credits int, level text, semester text, student_hours int,
  assessment_type text, skills_students_bring text[], places int, allow_cross_university boolean, is_example boolean
)
language sql stable security definer set search_path = '' as $$
  select m.id, m.code, m.title, u.short_name, m.credits, m.level, m.semester, m.student_hours,
    m.assessment_type, m.skills_students_bring, m.places, m.allow_cross_university, m.is_example
  from public.modules m join public.universities u on u.id = m.university_id
  where m.places > 0 and m.ends_on >= current_date
  order by u.short_name, m.code;
$$;

revoke execute on function public.public_roles(uuid) from public;
revoke execute on function public.public_briefs(uuid) from public;
revoke execute on function public.public_modules() from public;
grant execute on function public.public_roles(uuid) to anon, authenticated;
grant execute on function public.public_briefs(uuid) to anon, authenticated;
grant execute on function public.public_modules() to anon, authenticated;
