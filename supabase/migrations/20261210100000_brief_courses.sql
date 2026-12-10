-- Founders link a brief to the courses it suits, and say in their own words how
-- the work can help a student earn credit. Module leaders still decide.

alter table public.briefs add column if not exists course_codes text[] not null default '{}';
alter table public.briefs add column if not exists credit_note text not null default '';
alter table public.briefs drop constraint if exists briefs_credit_note_len;
alter table public.briefs add constraint briefs_credit_note_len check (char_length(credit_note) <= 600);
alter table public.briefs drop constraint if exists briefs_course_codes_len;
alter table public.briefs add constraint briefs_course_codes_len check (cardinality(course_codes) <= 12);

drop function if exists public.public_briefs(uuid);
create function public.public_briefs(p_id uuid default null)
returns table (
  id uuid, title text, problem text, deliverable text, brief_type text, skills text[], min_level text, hours int,
  window_start date, window_end date, venture_name text, venture_one_liner text, university text,
  course_codes text[], credit_note text
)
language sql stable security definer set search_path = '' as $$
  select b.id, b.title, b.problem, b.deliverable, b.brief_type, b.skills, b.min_level, b.hours,
    b.window_start, b.window_end, v.name, v.one_liner, u.short_name, b.course_codes, b.credit_note
  from public.briefs b
  join public.ventures v on v.id = b.venture_id
  left join public.universities u on u.id = v.university_id
  where b.moderation_status = 'approved' and b.status = 'open' and b.confidentiality = 'open'
    and b.window_end >= current_date
    and (p_id is null or b.id = p_id)
  order by b.window_start;
$$;

revoke execute on function public.public_briefs(uuid) from public;
grant execute on function public.public_briefs(uuid) to anon, authenticated;
