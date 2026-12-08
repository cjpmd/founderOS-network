-- Phase 5: credit-bearing projects and placements.
--
-- Rules that hold throughout:
-- * The module leader approves every placement; nobody at the venture is
--   contacted before that.
-- * The academic does all the marking. Founder feedback is never a grade.
-- * A placement goes live only when the student, the venture and the module
--   leader have all accepted the learning agreement.
-- * Limits: a venture hosts at most 2 active placements at a time; a module
--   takes at most `places` placements.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.level_rank(p_level text) returns int
language sql immutable as $$
  select case p_level when 'UG1' then 1 when 'UG2' then 2 when 'UG3' then 3 when 'UG4' then 4 when 'PG' then 5 else 0 end;
$$;

-- Which assessment types suit each kind of brief.
create or replace function public.assessment_fits(p_brief_type text) returns text[]
language sql immutable as $$
  select case p_brief_type
    when 'financial_model' then array['report', 'consultancy']
    when 'market_sizing' then array['report', 'consultancy']
    when 'legal_research' then array['report']
    when 'brand_ux' then array['design_output']
    when 'software_prototype' then array['software']
    when 'regulatory_pathway' then array['report', 'consultancy']
    when 'consultancy_report' then array['consultancy', 'report']
    when 'internship' then array['reflective_log']
    else array['report', 'other']
  end;
$$;

-- Credentials a student can claim for each kind of brief.
create or replace function public.credential_options(p_brief_type text) returns text[]
language sql immutable as $$
  select case p_brief_type
    when 'financial_model' then array['startup_financial_analysis', 'entrepreneurship_placement']
    when 'market_sizing' then array['market_research', 'entrepreneurship_placement']
    when 'legal_research' then array['legal_research', 'entrepreneurship_placement']
    when 'brand_ux' then array['design_thinking', 'entrepreneurship_placement']
    when 'consultancy_report' then array['startup_consulting', 'entrepreneurship_placement']
    when 'regulatory_pathway' then array['startup_consulting', 'entrepreneurship_placement']
    else array['entrepreneurship_placement']
  end;
$$;

create or replace function public.lower_array(p text[]) returns text[]
language sql immutable as $$
  select coalesce(array_agg(lower(x)), '{}') from unnest(p) x;
$$;

-- ---------------------------------------------------------------------------
-- Matching: score a brief against a module (spec section 8)
-- ---------------------------------------------------------------------------
create or replace function public.score_brief_module(p_brief uuid, p_module uuid, out score int, out reasons text[])
language plpgsql stable security definer set search_path = '' as $$
declare
  b public.briefs;
  m public.modules;
  v_overlap int;
begin
  select * into b from public.briefs where id = p_brief;
  select * into m from public.modules where id = p_module;
  score := 0;
  reasons := '{}';

  if m.assessment_type = any (public.assessment_fits(b.brief_type)) then
    score := score + 30;
    reasons := array_append(reasons, format('Assessment type fits (%s)', replace(m.assessment_type, '_', ' ')));
  end if;

  select count(*) into v_overlap
  from unnest(public.lower_array(b.skills)) s
  where s = any (public.lower_array(m.learning_outcomes || m.skills_students_bring));
  if cardinality(b.skills) = 0 then
    score := score + 10;
  elsif v_overlap >= 2 then
    score := score + 25;
    reasons := array_append(reasons, 'Skills match the learning outcomes');
  elsif v_overlap = 1 then
    score := score + 15;
    reasons := array_append(reasons, 'Some skills match the learning outcomes');
  end if;

  if b.window_start <= m.ends_on and b.window_end >= m.starts_on then
    score := score + 20;
    reasons := array_append(reasons, format('Timing fits %s', coalesce(nullif(m.semester, ''), 'the module dates')));
  end if;

  if b.hours <= m.student_hours then
    score := score + 15;
    reasons := array_append(reasons, format('%s hours fits the module''s %s', b.hours, m.student_hours));
  elsif b.hours <= m.student_hours * 1.25 then
    score := score + 7;
  end if;

  if public.level_rank(m.level) >= public.level_rank(b.min_level) then
    score := score + 10;
  end if;
end;
$$;

-- (Re)builds suggestions for one brief. Decided suggestions are left alone.
create or replace function public.generate_matches(p_brief uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare
  b public.briefs;
  v_uni uuid;
  m record;
  r record;
  v_count int := 0;
begin
  select * into b from public.briefs where id = p_brief;
  if not found then
    raise exception 'Brief not found.' using errcode = 'P0002';
  end if;
  if public.is_client_session() and not (public.is_admin() or public.is_venture_member(b.venture_id)) then
    raise exception 'Brief not found.' using errcode = 'P0002';
  end if;
  if b.status <> 'open' or b.moderation_status <> 'approved' then
    return 0;
  end if;
  select university_id into v_uni from public.ventures where id = b.venture_id;

  delete from public.match_suggestions where brief_id = p_brief and status = 'suggested';
  for m in
    select mo.id from public.modules mo
    join public.universities u on u.id = mo.university_id and u.is_member
    where mo.places > 0
      and mo.ends_on >= current_date
      and (mo.university_id = v_uni or mo.allow_cross_university)
  loop
    select * into r from public.score_brief_module(p_brief, m.id);
    if r.score >= 50 then
      insert into public.match_suggestions (brief_id, module_id, score, reasons)
      values (p_brief, m.id, r.score, r.reasons[1:3])
      on conflict (brief_id, module_id) do nothing;
      v_count := v_count + 1;
    end if;
  end loop;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Brief lifecycle
-- ---------------------------------------------------------------------------
create or replace function public.submit_brief(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare b public.briefs; v public.ventures; v_status text;
begin
  select * into b from public.briefs where id = p_id for update;
  if not found or not public.is_venture_member(b.venture_id) then
    raise exception 'Brief not found.' using errcode = 'P0002';
  end if;
  if b.status <> 'draft' then
    raise exception 'This brief has already been submitted.' using errcode = 'P0001';
  end if;
  select * into v from public.ventures where id = b.venture_id;
  v_status := case when v.is_staff_venture and not v.ip_check_cleared then 'awaiting_ip_check' else 'open' end;
  update public.briefs set status = v_status where id = p_id;
  perform public.log_action('brief.submitted', 'brief', p_id::text, jsonb_build_object('status', v_status));
  return v_status;
end;
$$;

create or replace function public.moderate_brief(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare b public.briefs;
begin
  if not public.is_admin() then
    raise exception 'Moderation is done by the network team.' using errcode = '42501';
  end if;
  update public.briefs set moderation_status = case when p_approve then 'approved' else 'rejected' end
  where id = p_id returning * into b;
  if not found then
    raise exception 'Brief not found.' using errcode = 'P0002';
  end if;
  if p_approve and b.status = 'open' then
    perform public.generate_matches(p_id);
  end if;
  perform public.enqueue_email(
    public.user_email(b.contact_user_id),
    case when p_approve then 'Your brief is live' else 'About your brief' end,
    'brief_moderated',
    case when p_approve
      then format('"%s" has been checked. Module leaders with a suitable module will see it.', b.title)
      else format('"%s" wasn''t approved. Reply to this email to find out why.', b.title) end);
  perform public.log_action(case when p_approve then 'brief.approved' else 'brief.rejected' end, 'brief', p_id::text);
  return case when p_approve then 'approved' else 'rejected' end;
end;
$$;

-- The network team records that the university's research and innovation
-- team has checked a staff venture. Held briefs then open.
create or replace function public.record_ip_check(p_venture uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare b record;
begin
  if not public.is_admin() then
    raise exception 'Only the network team can record IP checks.' using errcode = '42501';
  end if;
  update public.ventures set ip_check_cleared = true, ip_checked_by = auth.uid(), ip_checked_at = now()
  where id = p_venture;
  for b in update public.briefs set status = 'open' where venture_id = p_venture and status = 'awaiting_ip_check' returning id, moderation_status loop
    if b.moderation_status = 'approved' then
      perform public.generate_matches(b.id);
    end if;
  end loop;
  perform public.log_action('venture.ip_check_recorded', 'venture', p_venture::text);
end;
$$;

create or replace function public.close_brief(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare b public.briefs;
begin
  select * into b from public.briefs where id = p_id;
  if not found or not (public.is_venture_member(b.venture_id) or public.is_admin()) then
    raise exception 'Brief not found.' using errcode = 'P0002';
  end if;
  update public.briefs set status = 'closed' where id = p_id;
  delete from public.match_suggestions where brief_id = p_id and status = 'suggested';
end;
$$;

-- ---------------------------------------------------------------------------
-- Module leaders: suggestions and enrolments
-- ---------------------------------------------------------------------------
create or replace function public.can_manage_module(p_module uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or public.is_module_academic(p_module) or public.is_uni_admin(public.module_university(p_module));
$$;

create or replace function public.decide_suggestion(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare s public.match_suggestions;
begin
  select * into s from public.match_suggestions where id = p_id for update;
  if not found or not public.can_manage_module(s.module_id) then
    raise exception 'Suggestion not found.' using errcode = 'P0002';
  end if;
  update public.match_suggestions
  set status = case when p_approve then 'approved' else 'dismissed' end, decided_by = auth.uid(), decided_at = now()
  where id = p_id;
  perform public.log_action(case when p_approve then 'match.approved' else 'match.dismissed' end, 'match_suggestion', p_id::text);
  return case when p_approve then 'approved' else 'dismissed' end;
end;
$$;

create or replace function public.confirm_enrolment(p_module uuid, p_user uuid, p_confirm boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage_module(p_module) then
    raise exception 'Module not found.' using errcode = 'P0002';
  end if;
  if p_confirm then
    update public.module_enrolments set confirmed_by_academic = true, confirmed_at = now()
    where module_id = p_module and user_id = p_user;
  else
    delete from public.module_enrolments where module_id = p_module and user_id = p_user;
  end if;
  if not found and p_confirm then
    raise exception 'Enrolment not found.' using errcode = 'P0002';
  end if;
  perform public.log_action(case when p_confirm then 'enrolment.confirmed' else 'enrolment.removed' end, 'module', p_module::text,
    jsonb_build_object('user', p_user));
end;
$$;

-- ---------------------------------------------------------------------------
-- Creating placements
-- ---------------------------------------------------------------------------
-- Checks shared by applying and allocating. Raises if the pairing isn't allowed.
create or replace function public.check_placement_allowed(p_brief uuid, p_module uuid, p_student uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
declare b public.briefs; m public.modules; v_used int; v_active int;
begin
  select * into b from public.briefs where id = p_brief;
  select * into m from public.modules where id = p_module;
  if b.id is null or m.id is null then
    raise exception 'Brief or module not found.' using errcode = 'P0002';
  end if;
  if b.status not in ('open', 'placed') or b.moderation_status <> 'approved' then
    raise exception 'This brief isn''t open.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.match_suggestions where brief_id = p_brief and module_id = p_module and status = 'approved') then
    raise exception 'This brief hasn''t been approved for this module.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.module_enrolments where module_id = p_module and user_id = p_student and confirmed_by_academic) then
    raise exception 'The student isn''t confirmed on this module.' using errcode = 'P0001';
  end if;
  select count(*) into v_used from public.placements
  where module_id = p_module and status in ('approved', 'agreement_pending', 'live', 'completed');
  if v_used >= m.places then
    raise exception 'This module has no places left.' using errcode = 'P0001';
  end if;
  select count(*) into v_active from public.placements pl join public.briefs bb on bb.id = pl.brief_id
  where bb.venture_id = b.venture_id and pl.status in ('approved', 'agreement_pending', 'live');
  if v_active >= 2 then
    raise exception 'This venture already has two active placements.' using errcode = 'P0001';
  end if;
end;
$$;

-- Builds the learning agreement text. TODO-LEGAL: wording to be confirmed.
create or replace function public.agreement_body(p_placement uuid) returns text
language sql stable security definer set search_path = '' as $$
  select format(
    E'Learning agreement (template v0, TODO-LEGAL: wording to be confirmed)\n\n'
    'Brief: %s\nVenture: %s\nModule: %s %s (%s credits)\nWork window: %s to %s\nHours: up to %s, within the module''s %s student hours\n\n'
    'Deliverable: %s\n\n'
    '1. Assessment. The module leader sets and marks the assessment under the module''s own rules. Feedback from the venture informs the module leader but is not a grade.\n'
    '2. Hours and pay. This is assessed academic work. It is unpaid and limited to the hours above. Any extra work must be a separate, paid arrangement.\n'
    '3. Intellectual property. %s\n'
    '4. Confidentiality. The venture will not share confidential information unless the student agrees in writing. Confidentiality level: %s.\n'
    '5. Check-ins. The student and the venture each complete short check-ins at the start, middle and end.\n'
    '6. If things go wrong. If the venture stops responding for 10 working days, the module leader will be told and may end the placement. The student will not be penalised.\n'
    '7. Withdrawing. Any party can end the placement by telling the module leader.',
    b.title, v.name, m.code, m.title, m.credits, b.window_start, b.window_end, b.hours, m.student_hours, b.deliverable,
    case b.ip_position
      when 'default_licence' then 'The student owns what they create. The venture gets a free, non-exclusive licence to use the deliverable.'
      else 'As agreed between the student and the venture: ' || coalesce(nullif(b.ip_position_note, ''), 'see note')
    end,
    b.confidentiality)
  from public.placements pl
  join public.briefs b on b.id = pl.brief_id
  join public.ventures v on v.id = b.venture_id
  join public.modules m on m.id = pl.module_id
  where pl.id = p_placement;
$$;

-- Approves a placement and issues the agreement. Internal.
create or replace function public.issue_agreement(p_placement uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare pl public.placements; b public.briefs;
begin
  select * into pl from public.placements where id = p_placement;
  select * into b from public.briefs where id = pl.brief_id;
  update public.placements
  set status = 'agreement_pending', approved_at = now(), academic_id = coalesce(academic_id, auth.uid())
  where id = p_placement;
  insert into public.placement_agreements (placement_id, template_version, body_snapshot)
  values (p_placement, 'v0', public.agreement_body(p_placement))
  on conflict (placement_id) do nothing;
  update public.briefs set status = 'placed' where id = pl.brief_id and status = 'open';
  perform public.enqueue_email(public.user_email(pl.student_user_id), 'Your placement is approved', 'placement_approved',
    format('Your placement on "%s" has been approved by your module leader. Please read and accept the learning agreement.', b.title));
  perform public.enqueue_email(public.user_email(b.contact_user_id), 'A student has been placed on your brief', 'placement_approved',
    format('A student has been placed on "%s". Please read and accept the learning agreement.', b.title));
end;
$$;
revoke execute on function public.issue_agreement(uuid) from public, anon, authenticated;

-- Student applies (modules where students apply).
create or replace function public.apply_for_brief(p_brief uuid, p_module uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; m public.modules;
begin
  if not public.is_member() then
    raise exception 'Only members can apply.' using errcode = '42501';
  end if;
  select * into m from public.modules where id = p_module;
  if m.allocation_mode <> 'student_applies' then
    raise exception 'Your module leader allocates students on this module.' using errcode = 'P0001';
  end if;
  perform public.check_placement_allowed(p_brief, p_module, auth.uid());
  insert into public.placements (brief_id, module_id, student_user_id, status)
  values (p_brief, p_module, auth.uid(), 'proposed')
  returning id into v_id;
  -- The module leader decides next. The venture is not contacted yet.
  perform public.log_action('placement.applied', 'placement', v_id::text);
  return v_id;
end;
$$;

-- Module leader allocates a confirmed student directly.
create or replace function public.allocate_student(p_brief uuid, p_module uuid, p_student uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.can_manage_module(p_module) then
    raise exception 'Module not found.' using errcode = 'P0002';
  end if;
  perform public.check_placement_allowed(p_brief, p_module, p_student);
  insert into public.placements (brief_id, module_id, student_user_id, academic_id, status)
  values (p_brief, p_module, p_student, auth.uid(), 'approved')
  returning id into v_id;
  perform public.issue_agreement(v_id);
  perform public.log_action('placement.allocated', 'placement', v_id::text);
  return v_id;
end;
$$;

-- Module leader approves or declines a student's application.
create or replace function public.decide_placement(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare pl public.placements;
begin
  select * into pl from public.placements where id = p_id for update;
  if not found or not public.can_manage_module(pl.module_id) then
    raise exception 'Placement not found.' using errcode = 'P0002';
  end if;
  if pl.status <> 'proposed' then
    raise exception 'This placement has already been decided.' using errcode = 'P0001';
  end if;
  if p_approve then
    perform public.check_placement_allowed(pl.brief_id, pl.module_id, pl.student_user_id);
    perform public.issue_agreement(p_id);
  else
    update public.placements set status = 'withdrawn' where id = p_id;
    perform public.enqueue_email(public.user_email(pl.student_user_id), 'About your project application', 'placement_declined',
      'Your module leader didn''t approve this placement. Ask them about other briefs for your module.');
  end if;
  perform public.log_action(case when p_approve then 'placement.approved' else 'placement.declined' end, 'placement', p_id::text);
  return case when p_approve then 'approved' else 'declined' end;
end;
$$;

-- Emails the placement's module leader (the approving academic, or the module owner). Internal.
create or replace function public.notify_academic(p_placement uuid, p_subject text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_email text;
begin
  select public.user_email(coalesce(pl.academic_id, m.owner_academic_id)) into v_email
  from public.placements pl join public.modules m on m.id = pl.module_id
  where pl.id = p_placement;
  if v_email is not null then
    perform public.enqueue_email(v_email, p_subject, 'placement_flagged', p_body, jsonb_build_object('placement_id', p_placement));
  end if;
end;
$$;
revoke execute on function public.notify_academic(uuid, text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Agreement, safety checks, check-ins, feedback, completion
-- ---------------------------------------------------------------------------
-- Which side of a placement the caller is on: student, venture or academic.
create or replace function public.placement_party(p_placement uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when pl.student_user_id = auth.uid() then 'student'
    when public.is_venture_member(b.venture_id) then 'venture'
    when public.can_manage_module(pl.module_id) or pl.academic_id = auth.uid() then 'academic'
  end
  from public.placements pl join public.briefs b on b.id = pl.brief_id
  where pl.id = p_placement;
$$;

create or replace function public.set_safety_checklist(p_placement uuid, p_on_site boolean, p_checklist jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.placement_party(p_placement) is distinct from 'academic' then
    raise exception 'Only the module leader can record placement checks.' using errcode = '42501';
  end if;
  update public.placement_agreements set on_site = p_on_site, safety_checklist = coalesce(p_checklist, '{}'::jsonb)
  where placement_id = p_placement;
end;
$$;

create or replace function public.accept_agreement(p_placement uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_party text; a public.placement_agreements; pl public.placements;
begin
  select * into pl from public.placements where id = p_placement for update;
  v_party := public.placement_party(p_placement);
  if v_party is null then
    raise exception 'Placement not found.' using errcode = 'P0002';
  end if;
  if pl.status <> 'agreement_pending' then
    raise exception 'This agreement isn''t waiting for acceptance.' using errcode = 'P0001';
  end if;
  select * into a from public.placement_agreements where placement_id = p_placement;
  if v_party = 'academic' and a.on_site and not (
    coalesce((a.safety_checklist ->> 'insurance')::boolean, false)
    and coalesce((a.safety_checklist ->> 'health_and_safety')::boolean, false)
    and coalesce((a.safety_checklist ->> 'risk_assessment')::boolean, false)
  ) then
    raise exception 'Complete the on-site placement checks before accepting.' using errcode = 'P0001';
  end if;

  update public.placement_agreements set
    accepted_by_student_at = case when v_party = 'student' then coalesce(accepted_by_student_at, now()) else accepted_by_student_at end,
    accepted_by_venture_at = case when v_party = 'venture' then coalesce(accepted_by_venture_at, now()) else accepted_by_venture_at end,
    accepted_by_academic_at = case when v_party = 'academic' then coalesce(accepted_by_academic_at, now()) else accepted_by_academic_at end
  where placement_id = p_placement
  returning * into a;

  if a.accepted_by_student_at is not null and a.accepted_by_venture_at is not null and a.accepted_by_academic_at is not null then
    update public.placements set status = 'live' where id = p_placement;
    perform public.log_action('placement.live', 'placement', p_placement::text);
    return 'live';
  end if;
  return 'accepted';
end;
$$;

create or replace function public.submit_checkin(p_placement uuid, p_stage text, p_responses jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_party text; pl public.placements;
begin
  select * into pl from public.placements where id = p_placement;
  v_party := public.placement_party(p_placement);
  if v_party not in ('student', 'venture') then
    raise exception 'Only the student and the venture complete check-ins.' using errcode = '42501';
  end if;
  if pl.status not in ('live', 'completed') then
    raise exception 'Check-ins open once the placement is live.' using errcode = 'P0001';
  end if;
  insert into public.placement_checkins (placement_id, stage, by_role, submitted_by, responses)
  values (p_placement, p_stage, v_party, auth.uid(), coalesce(p_responses, '{}'::jsonb))
  on conflict (placement_id, stage, by_role)
  do update set responses = excluded.responses, submitted_by = excluded.submitted_by, submitted_at = now();
  -- A check-in that says things aren't on track tells the module leader.
  if coalesce((p_responses ->> 'on_track')::boolean, true) = false then
    update public.placements set flagged = true, flag_reason = format('%s check-in (%s): not on track', initcap(p_stage), v_party)
    where id = p_placement;
    perform public.notify_academic(p_placement, 'A placement needs attention',
      'A check-in on one of your placements says things aren''t on track. Please take a look.');
  end if;
end;
$$;

create or replace function public.submit_feedback(p_placement uuid, p_rating int, p_comments text) returns void
language plpgsql security definer set search_path = '' as $$
declare pl public.placements;
begin
  select * into pl from public.placements where id = p_placement;
  if public.placement_party(p_placement) is distinct from 'venture' then
    raise exception 'Only the venture gives feedback.' using errcode = '42501';
  end if;
  if pl.status not in ('live', 'completed') then
    raise exception 'Feedback opens once the placement is live.' using errcode = 'P0001';
  end if;
  insert into public.placement_feedback (placement_id, founder_rating, comments, submitted_by)
  values (p_placement, p_rating, coalesce(p_comments, ''), auth.uid())
  on conflict (placement_id) do update set founder_rating = excluded.founder_rating, comments = excluded.comments,
    submitted_by = excluded.submitted_by, submitted_at = now();
end;
$$;

create or replace function public.complete_placement(p_placement uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare pl public.placements;
begin
  select * into pl from public.placements where id = p_placement for update;
  if public.placement_party(p_placement) is distinct from 'academic' then
    raise exception 'Only the module leader can mark a placement complete.' using errcode = '42501';
  end if;
  if pl.status <> 'live' then
    raise exception 'Only live placements can be completed.' using errcode = 'P0001';
  end if;
  update public.placements set status = 'completed', completed_at = now(), flagged = false where id = p_placement;
  perform public.enqueue_email(public.user_email(pl.student_user_id), 'Placement complete', 'placement_completed',
    'Your module leader has marked your placement complete. You can now claim your credential.');
  perform public.log_action('placement.completed', 'placement', p_placement::text);
end;
$$;

create or replace function public.withdraw_placement(p_placement uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare pl public.placements;
begin
  select * into pl from public.placements where id = p_placement for update;
  if public.placement_party(p_placement) is null then
    raise exception 'Placement not found.' using errcode = 'P0002';
  end if;
  if pl.status in ('completed', 'withdrawn') then
    raise exception 'This placement has already ended.' using errcode = 'P0001';
  end if;
  update public.placements set status = 'withdrawn', flag_reason = coalesce(p_reason, '') where id = p_placement;
  perform public.notify_academic(p_placement, 'A placement was withdrawn',
    format('A placement on one of your modules was withdrawn. Reason given: %s', coalesce(nullif(p_reason, ''), 'none')));
  perform public.log_action('placement.withdrawn', 'placement', p_placement::text, jsonb_build_object('by', public.placement_party(p_placement)));
end;
$$;

-- Scheduled: flag live placements with missing check-ins.
create or replace function public.flag_overdue_checkins() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; v_count int := 0;
begin
  for r in
    select pl.id, pl.academic_id, b.window_start, b.window_end
    from public.placements pl join public.briefs b on b.id = pl.brief_id
    where pl.status = 'live' and not pl.flagged
  loop
    if (current_date > r.window_start + 7 and (select count(*) from public.placement_checkins c where c.placement_id = r.id and c.stage = 'start') < 2)
      or (current_date > r.window_start + (r.window_end - r.window_start) / 2 + 7
          and (select count(*) from public.placement_checkins c where c.placement_id = r.id and c.stage = 'mid') < 2) then
      update public.placements set flagged = true, flag_reason = 'A check-in is overdue' where id = r.id;
      perform public.notify_academic(r.id, 'A placement check-in is overdue',
        'A check-in on one of your placements is more than a week overdue. Please take a look.');
      v_count := v_count + 1;
    end if;
  end loop;
  return v_count;
end;
$$;
revoke execute on function public.flag_overdue_checkins() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Credentials
-- ---------------------------------------------------------------------------
create or replace function public.claim_credential(p_placement uuid, p_key text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare pl public.placements; b public.briefs; v_id uuid;
begin
  select * into pl from public.placements where id = p_placement;
  if not found or pl.student_user_id <> auth.uid() then
    raise exception 'Placement not found.' using errcode = 'P0002';
  end if;
  if pl.status <> 'completed' then
    raise exception 'You can claim a credential once your module leader marks the placement complete.' using errcode = 'P0001';
  end if;
  select * into b from public.briefs where id = pl.brief_id;
  if not (p_key = any (public.credential_options(b.brief_type))) then
    raise exception 'That credential doesn''t fit this placement.' using errcode = 'P0001';
  end if;
  insert into public.credentials (placement_id, user_id, credential_key)
  values (p_placement, auth.uid(), p_key)
  on conflict (placement_id, credential_key) do update set claimed_at = public.credentials.claimed_at
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.mark_credential_exported(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.credentials set exported_at = coalesce(exported_at, now())
  where id = p_id and user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Applied-learning register (university admins, module leaders, network team)
-- ---------------------------------------------------------------------------
create or replace function public.applied_learning_register(p_university uuid)
returns table (
  placement_id uuid, module_code text, module_title text, credits int, level text,
  brief_title text, brief_type text, venture_name text, student_name text,
  status text, approved_at timestamptz, completed_at timestamptz,
  founder_rating int, credentials text[], cross_university boolean
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.is_admin() or public.is_uni_admin(p_university)) then
    raise exception 'Only the university''s contacts can see its register.' using errcode = '42501';
  end if;
  return query
  select pl.id, m.code, m.title, m.credits, m.level, b.title, b.brief_type, v.name, p.display_name,
    pl.status, pl.approved_at, pl.completed_at, f.founder_rating,
    coalesce((select array_agg(c.credential_key order by c.credential_key) from public.credentials c where c.placement_id = pl.id), '{}'),
    v.university_id is distinct from m.university_id
  from public.placements pl
  join public.modules m on m.id = pl.module_id
  join public.briefs b on b.id = pl.brief_id
  join public.ventures v on v.id = b.venture_id
  left join public.profiles p on p.user_id = pl.student_user_id
  left join public.placement_feedback f on f.placement_id = pl.id
  where m.university_id = p_university and pl.status <> 'withdrawn'
  order by pl.created_at desc;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'public.generate_matches(uuid)', 'public.submit_brief(uuid)', 'public.moderate_brief(uuid, boolean)',
    'public.record_ip_check(uuid)', 'public.close_brief(uuid)', 'public.decide_suggestion(uuid, boolean)',
    'public.confirm_enrolment(uuid, uuid, boolean)', 'public.apply_for_brief(uuid, uuid)',
    'public.allocate_student(uuid, uuid, uuid)', 'public.decide_placement(uuid, boolean)',
    'public.placement_party(uuid)', 'public.set_safety_checklist(uuid, boolean, jsonb)',
    'public.accept_agreement(uuid)', 'public.submit_checkin(uuid, text, jsonb)',
    'public.submit_feedback(uuid, int, text)', 'public.complete_placement(uuid)',
    'public.withdraw_placement(uuid, text)', 'public.claim_credential(uuid, text)',
    'public.mark_credential_exported(uuid)', 'public.applied_learning_register(uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;

-- Internal building blocks: not callable by clients.
revoke execute on function public.score_brief_module(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.check_placement_allowed(uuid, uuid, uuid) from public, anon, authenticated;

-- Students on a module can see its approved suggestions, so they know which briefs fit.
create policy suggestions_read_students on public.match_suggestions for select to authenticated using (
  status = 'approved' and public.is_confirmed_on_module(module_id)
);

-- People on a placement (including a venture at another university) can see its module.
create policy modules_read_participants on public.modules for select to authenticated using (
  exists (select 1 from public.placements pl where pl.module_id = modules.id and public.can_view_placement(pl.id))
  or exists (
    select 1 from public.match_suggestions s
    where s.module_id = modules.id and s.status = 'approved' and public.is_venture_member(public.brief_venture(s.brief_id))
  )
);

-- Ventures don't see a student's application until the module leader has
-- approved it ("nobody is contacted before approval").
create or replace function public.can_view_placement(p_placement uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.placements pl
    where pl.id = p_placement
      and (
        public.is_admin()
        or pl.student_user_id = auth.uid()
        or pl.academic_id = auth.uid()
        or public.is_module_academic(pl.module_id)
        or public.is_uni_admin(public.module_university(pl.module_id))
        or (pl.status <> 'proposed' and public.is_venture_member(public.brief_venture(pl.brief_id)))
      )
  );
$$;

-- Check venture membership on the row itself, so a founder can insert a
-- brief and read it back in the same statement (INSERT ... RETURNING).
drop policy briefs_read on public.briefs;
create policy briefs_read on public.briefs for select to authenticated using (
  public.is_venture_member(venture_id) or public.can_view_brief(id)
);
