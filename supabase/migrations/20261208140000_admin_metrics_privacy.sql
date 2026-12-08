-- Phase 7: metrics with small-number suppression, account deletion, data
-- export, inactivity clean-up, and admin controls over members.

-- ---------------------------------------------------------------------------
-- Deleting a person must not be blocked by records they created. Keep the
-- record and clear the link to the person.
-- ---------------------------------------------------------------------------
do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('user_roles', 'approved_by'), ('ventures', 'ip_checked_by'), ('trial_sprints', 'created_by'),
      ('roles_posts', 'created_by'), ('modules', 'owner_academic_id'), ('briefs', 'contact_user_id'),
      ('briefs', 'created_by'), ('match_suggestions', 'decided_by'), ('placements', 'academic_id'),
      ('placement_checkins', 'submitted_by'), ('placement_feedback', 'submitted_by'),
      ('expert_requests', 'requested_by'), ('stories', 'founder_signoff_by')
    ) as t (tbl, col)
  loop
    execute format('alter table public.%I drop constraint if exists %I', c.tbl, c.tbl || '_' || c.col || '_fkey');
    execute format('alter table public.%I alter column %I drop not null', c.tbl, c.col);
    execute format(
      'alter table public.%I add constraint %I foreign key (%I) references auth.users (id) on delete set null',
      c.tbl, c.tbl || '_' || c.col || '_fkey', c.col);
  end loop;
end;
$$;

alter table public.profiles
  add column if not exists inactivity_warnings int not null default 0 check (inactivity_warnings between 0 and 2),
  add column if not exists inactivity_warned_at timestamptz;

-- Being active again cancels any inactivity warnings.
create or replace function public.reset_inactivity() returns trigger
language plpgsql as $$
begin
  if new.last_active_at > old.last_active_at then
    new.inactivity_warnings := 0;
    new.inactivity_warned_at := null;
  end if;
  return new;
end;
$$;
create trigger profiles_reset_inactivity before update on public.profiles
  for each row execute function public.reset_inactivity();

-- Called when a signed-in person uses the members area. Writes at most daily.
create or replace function public.touch_activity() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set last_active_at = now()
  where user_id = auth.uid() and last_active_at < now() - interval '1 day';
$$;

-- ---------------------------------------------------------------------------
-- Hard delete of one person. Internal: called by delete_my_account and the
-- inactivity job, never directly by a client.
-- ---------------------------------------------------------------------------
create or replace function public.delete_user_account(p_user uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
  v record;
begin
  select email into v_email from auth.users where id = p_user;
  if v_email is null then
    return;
  end if;
  if exists (select 1 from public.user_roles where user_id = p_user and role = 'admin' and status = 'approved')
    and (select count(*) from public.user_roles where role = 'admin' and status = 'approved') = 1 then
    raise exception 'The last network admin can''t delete their account. Make someone else an admin first.'
      using errcode = 'P0001';
  end if;

  -- Ventures: hand each one to another team member, or delete it if they were alone.
  for v in select id from public.ventures where owner_user_id = p_user loop
    update public.ventures set owner_user_id = (
      select vm.user_id from public.venture_members vm
      where vm.venture_id = v.id and vm.user_id <> p_user order by vm.created_at limit 1)
    where id = v.id
      and exists (select 1 from public.venture_members vm where vm.venture_id = v.id and vm.user_id <> p_user);
    delete from public.ventures where id = v.id and owner_user_id = p_user;
  end loop;
  -- Briefs keep a contact: the venture's owner.
  update public.briefs b set contact_user_id = v2.owner_user_id
  from public.ventures v2 where v2.id = b.venture_id and b.contact_user_id = p_user and v2.owner_user_id <> p_user;

  -- Trial sprints list members in an array, which a foreign key can't clear.
  update public.trial_sprints set member_ids = array_remove(member_ids, p_user) where p_user = any (member_ids);
  delete from public.trial_sprints where cardinality(member_ids) < 2;

  -- Emails already written to them.
  delete from public.outbox where lower(to_email) = lower(v_email);

  perform public.log_action('account.deleted', 'user', p_user::text, jsonb_build_object('reason', p_reason));
  delete from auth.users where id = p_user;
end;
$$;
revoke execute on function public.delete_user_account(uuid, text) from public, anon, authenticated;

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  perform public.delete_user_account(auth.uid(), 'own request');
end;
$$;

-- ---------------------------------------------------------------------------
-- Everything the network holds about the signed-in person, as JSON.
-- ---------------------------------------------------------------------------
create or replace function public.export_my_data() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  q text;
  result jsonb;
begin
  if me is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'exported_at', now(),
    'account', (select jsonb_build_object('email', u.email, 'created_at', u.created_at) from auth.users u where u.id = me),
    'profile', (select to_jsonb(p) - 'inactivity_warned_at' from public.profiles p where p.user_id = me),
    'roles', coalesce((select jsonb_agg(to_jsonb(r)) from public.user_roles r where r.user_id = me), '[]'),
    'ventures', coalesce((select jsonb_agg(to_jsonb(v) || jsonb_build_object('my_role_title', vm.role_title))
      from public.venture_members vm join public.ventures v on v.id = vm.venture_id where vm.user_id = me), '[]'),
    'introductions_sent', coalesce((select jsonb_agg(to_jsonb(i)) from public.intro_requests i where i.from_user = me), '[]'),
    'introductions_received', coalesce((select jsonb_agg(to_jsonb(i)) from public.intro_requests i where i.to_user = me), '[]'),
    'trial_sprints', coalesce((select jsonb_agg(to_jsonb(s)) from public.trial_sprints s where me = any (s.member_ids)), '[]'),
    'role_applications', coalesce((select jsonb_agg(to_jsonb(a)) from public.role_applications a where a.user_id = me), '[]'),
    'reports_made', coalesce((select jsonb_agg(to_jsonb(r)) from public.reports r where r.reported_by = me), '[]'),
    'module_enrolments', coalesce((select jsonb_agg(to_jsonb(e)) from public.module_enrolments e where e.user_id = me), '[]'),
    'placements', coalesce((select jsonb_agg(to_jsonb(p)) from public.placements p where p.student_user_id = me), '[]'),
    'placement_checkins', coalesce((select jsonb_agg(to_jsonb(c)) from public.placement_checkins c where c.submitted_by = me), '[]'),
    'credentials', coalesce((select jsonb_agg(to_jsonb(c)) from public.credentials c where c.user_id = me), '[]'),
    'expert_profile', (select to_jsonb(e) from public.experts e where e.user_id = me),
    'expert_hours', coalesce((select jsonb_agg(to_jsonb(h)) from public.expert_hours h
      join public.experts e on e.id = h.expert_id where e.user_id = me), '[]'),
    'expert_requests_made', coalesce((select jsonb_agg(to_jsonb(r)) from public.expert_requests r where r.requested_by = me), '[]'),
    'event_registrations', coalesce((select jsonb_agg(to_jsonb(r)) from public.event_registrations r where r.user_id = me), '[]'),
    'support_requests', coalesce((select jsonb_agg(to_jsonb(s)) from public.support_referrals s where s.user_id = me), '[]'),
    'emails_sent_to_you', coalesce((select jsonb_agg(jsonb_build_object('subject', o.subject, 'created_at', o.created_at))
      from public.outbox o join auth.users u on lower(u.email) = lower(o.to_email) where u.id = me), '[]'),
    'activity_log', coalesce((select jsonb_agg(jsonb_build_object('action', a.action, 'target_type', a.target_type, 'at', a.created_at))
      from public.audit_log a where a.actor = me), '[]')
  ) into result;
  return result;
end;
$$;

-- ---------------------------------------------------------------------------
-- Inactivity: two warnings two weeks apart after 12 months, then deletion.
-- Scheduled daily.
-- ---------------------------------------------------------------------------
create or replace function public.process_inactive_accounts() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  p record;
  v_warned int := 0;
  v_deleted int := 0;
begin
  for p in
    select pr.user_id, pr.inactivity_warnings, u.email
    from public.profiles pr join auth.users u on u.id = pr.user_id
    where pr.last_active_at < now() - interval '12 months'
      and (pr.inactivity_warnings = 0 or pr.inactivity_warned_at < now() - interval '14 days')
      and not exists (select 1 from public.user_roles r where r.user_id = pr.user_id and r.role = 'admin' and r.status = 'approved')
  loop
    if p.inactivity_warnings < 2 then
      perform public.enqueue_email(p.email,
        case when p.inactivity_warnings = 0 then 'Your network account will be deleted'
          else 'Last reminder: your network account will be deleted' end,
        'inactivity_warning',
        format('You haven''t signed in for a year, so we''ll delete your account and profile %s. Sign in to keep it.',
          case when p.inactivity_warnings = 0 then 'in four weeks' else 'in two weeks' end));
      update public.profiles set inactivity_warnings = p.inactivity_warnings + 1, inactivity_warned_at = now()
      where user_id = p.user_id;
      v_warned := v_warned + 1;
    else
      perform public.delete_user_account(p.user_id, 'inactive for 12 months');
      v_deleted := v_deleted + 1;
    end if;
  end loop;
  return jsonb_build_object('warned', v_warned, 'deleted', v_deleted);
end;
$$;
revoke execute on function public.process_inactive_accounts() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin controls over members
-- ---------------------------------------------------------------------------
create or replace function public.set_suspended(p_user uuid, p_suspended boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  p public.profiles;
  v_status text;
begin
  if not public.is_admin() then
    raise exception 'Only the network team can suspend accounts.' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'You can''t suspend yourself.' using errcode = 'P0001';
  end if;
  select * into p from public.profiles where user_id = p_user for update;
  if not found then
    raise exception 'Person not found.' using errcode = 'P0002';
  end if;
  v_status := case
    when p_suspended then 'suspended'
    when p.affiliation in ('student', 'staff', 'graduate') and p.adult_confirmed_at is not null then 'approved'
    else 'not_member'
  end;
  update public.profiles set membership_status = v_status,
    visible_in_browse = case when p_suspended then false else visible_in_browse end
  where user_id = p_user;
  perform public.log_action(case when p_suspended then 'member.suspended' else 'member.reinstated' end, 'user', p_user::text);
  return v_status;
end;
$$;

create or replace function public.revoke_role(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.user_roles;
begin
  if not public.is_admin() then
    raise exception 'Only the network team can remove roles.' using errcode = '42501';
  end if;
  select * into r from public.user_roles where id = p_id for update;
  if not found or r.status <> 'approved' then
    raise exception 'That role isn''t active.' using errcode = 'P0002';
  end if;
  if r.role = 'admin' and (select count(*) from public.user_roles where role = 'admin' and status = 'approved') = 1 then
    raise exception 'There must always be at least one network admin.' using errcode = 'P0001';
  end if;
  update public.user_roles set status = 'revoked' where id = p_id;
  perform public.log_action('role.revoked', 'user_role', p_id::text, jsonb_build_object('role', r.role, 'user', r.user_id));
end;
$$;

-- ---------------------------------------------------------------------------
-- Metrics. Raw figures are internal; network_metrics checks who is asking
-- and hides small numbers (1 to 4) so individuals can't be identified.
-- ---------------------------------------------------------------------------
create or replace function public.metrics_raw(p uuid)
returns table (ord int, section text, metric text, breakdown text, value numeric, base numeric, kind text)
language sql stable security definer set search_path = '' as $$
  with uni as (
    select id, name from public.universities where is_member and (p is null or id = p)
  ),
  pl as (
    select pl.status, pl.student_user_id, m.university_id as module_uni, m.code as module_code, m.credits,
      sp.university_id as student_uni, v.university_id as venture_uni, f.founder_rating
    from public.placements pl
    join public.modules m on m.id = pl.module_id
    join public.briefs b on b.id = pl.brief_id
    join public.ventures v on v.id = b.venture_id
    left join public.profiles sp on sp.user_id = pl.student_user_id
    left join public.placement_feedback f on f.placement_id = pl.id
    where pl.approved_at is not null
  ),
  posts as (
    select rp.id, v.university_id,
      exists (select 1 from public.role_applications a where a.role_post_id = rp.id and a.status = 'accepted') as filled
    from public.roles_posts rp join public.ventures v on v.id = rp.venture_id
    where rp.moderation_status = 'approved' and (p is null or v.university_id = p)
  ),
  brs as (
    select b.id,
      exists (select 1 from public.placements x where x.brief_id = b.id
        and x.status in ('approved', 'agreement_pending', 'live', 'completed')) as placed
    from public.briefs b join public.ventures v on v.id = b.venture_id
    where b.moderation_status = 'approved' and b.status <> 'draft' and (p is null or v.university_id = p)
  ),
  intros as (
    select i.status from public.intro_requests i join public.profiles fp on fp.user_id = i.from_user
    where p is null or fp.university_id = p
  ),
  sprints as (
    select s.outcome from public.trial_sprints s
    where p is null or exists (select 1 from public.profiles x where x.user_id = any (s.member_ids) and x.university_id = p)
  ),
  ledger as (
    select u.name,
      coalesce((select sum(h.hours) from public.expert_hours h where h.giver_university_id = u.id), 0) as given,
      coalesce((select sum(h.hours) from public.expert_hours h where h.receiver_university_id = u.id), 0) as received
    from uni u
  )
  select 10, 'People', 'Members', u.name, count(pr.user_id)::numeric, null::numeric, 'count'
    from uni u left join public.profiles pr on pr.university_id = u.id and pr.membership_status = 'approved' group by u.name
  union all
  select 11, 'People', 'Founders (on a venture team)', u.name, count(distinct vm.user_id)::numeric, null, 'count'
    from uni u left join public.profiles pr on pr.university_id = u.id
    left join public.venture_members vm on vm.user_id = pr.user_id group by u.name
  union all
  select 12, 'People', 'Profiles visible to members', u.name, count(pr.user_id)::numeric, null, 'count'
    from uni u left join public.profiles pr on pr.university_id = u.id
      and pr.membership_status = 'approved' and pr.visible_in_browse group by u.name
  union all
  select 20, 'Co-founders and roles', 'Introductions requested', '', count(*)::numeric, null, 'count' from intros
  union all
  select 21, 'Co-founders and roles', 'Introductions accepted', '', count(*) filter (where status = 'accepted')::numeric, null, 'count' from intros
  union all
  select 22, 'Co-founders and roles', 'Trial sprints started', '', count(*)::numeric, null, 'count' from sprints
  union all
  select 23, 'Co-founders and roles', 'Trial sprints continuing', '', count(*) filter (where outcome = 'continuing')::numeric, null, 'count' from sprints
  union all
  select 24, 'Co-founders and roles', 'Roles posted', '', count(*)::numeric, null, 'count' from posts
  union all
  select 25, 'Co-founders and roles', 'Roles filled', '', count(*) filter (where filled)::numeric, null, 'count' from posts
  union all
  select 30, 'Projects for credit', 'Briefs posted', '', count(*)::numeric, null, 'count' from brs
  union all
  select 31, 'Projects for credit', 'Briefs with a placement', '', count(*) filter (where placed)::numeric, null, 'count' from brs
  union all
  select 32, 'Projects for credit', 'Students placed, by their university', u.name,
    count(distinct pl.student_user_id) filter (where pl.status in ('approved', 'agreement_pending', 'live', 'completed'))::numeric, null, 'count'
    from uni u left join pl on pl.student_uni = u.id group by u.name
  union all
  select 33, 'Projects for credit', 'Students placed, by module', pl.module_code,
    count(distinct pl.student_user_id)::numeric, null, 'count'
    from pl where pl.status in ('approved', 'agreement_pending', 'live', 'completed') and (p is null or pl.module_uni = p)
    group by pl.module_code
  union all
  select 34, 'Projects for credit', 'Credits supported (completed placements)', '',
    coalesce(sum(pl.credits) filter (where pl.status = 'completed'), 0)::numeric, null, 'count'
    from pl where p is null or pl.module_uni = p
  union all
  select 35, 'Projects for credit', 'Placement completion rate (%)', '',
    100.0 * count(*) filter (where pl.status = 'completed') / nullif(count(*) filter (where pl.status in ('completed', 'withdrawn')), 0),
    count(*) filter (where pl.status in ('completed', 'withdrawn'))::numeric, 'rate'
    from pl where p is null or pl.module_uni = p
  union all
  select 36, 'Projects for credit', 'Average founder rating (out of 5, not a grade)', '',
    avg(pl.founder_rating)::numeric, count(pl.founder_rating)::numeric, 'avg'
    from pl where p is null or pl.module_uni = p
  union all
  select 37, 'Projects for credit', 'Cross-university placements', '',
    count(*) filter (where pl.student_uni is distinct from pl.venture_uni
      and pl.status in ('approved', 'agreement_pending', 'live', 'completed'))::numeric, null, 'count'
    from pl where p is null or pl.student_uni = p or pl.venture_uni = p
  union all
  select 40, 'Experts', 'Expert hours given', l.name, l.given, null, 'count' from ledger l
  union all
  select 41, 'Experts', 'Expert hours received', l.name, l.received, null, 'count' from ledger l
  union all
  select 50, 'Events', 'Places taken at past events', '', count(*)::numeric, null, 'count'
    from public.event_registrations r join public.events e on e.id = r.event_id
    left join public.profiles pr on pr.user_id = r.user_id
    where r.status = 'registered' and e.starts_at < now() and (p is null or pr.university_id = p);
$$;
revoke execute on function public.metrics_raw(uuid) from public, anon, authenticated;

create or replace function public.network_metrics(p_university uuid default null)
returns table (section text, metric text, breakdown text, value numeric, suppressed boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.is_admin() or (p_university is not null and public.has_role('university_admin', p_university))) then
    raise exception 'You can''t see these figures.' using errcode = '42501';
  end if;
  return query
  with r as (
    select m.*,
      case when m.kind in ('rate', 'avg') then coalesce(m.base, 0) < 5
        else m.value > 0 and m.value < 5 end as hide
    from public.metrics_raw(p_university) m
  )
  select r.section, r.metric, r.breakdown,
    case when r.hide then null else round(r.value, 1) end, r.hide
  from r order by r.ord, r.breakdown;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'public.touch_activity()', 'public.delete_my_account()', 'public.export_my_data()',
    'public.set_suspended(uuid, boolean)', 'public.revoke_role(uuid)', 'public.network_metrics(uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
