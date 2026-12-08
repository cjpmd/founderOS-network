-- Phase 6: skills exchange, events, founder stories, funder interest, support.

-- ---------------------------------------------------------------------------
-- Contact details: add assigned expert <-> venture team
-- ---------------------------------------------------------------------------
create or replace function public.expert_connected(p_a uuid, p_b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.expert_requests r
    join public.experts x on x.id = r.assigned_expert_id
    join public.venture_members vm on vm.venture_id = r.venture_id
    where r.status in ('assigned', 'done')
      and ((x.user_id = p_a and vm.user_id = p_b) or (x.user_id = p_b and vm.user_id = p_a))
  );
$$;
revoke execute on function public.expert_connected(uuid, uuid) from public, anon, authenticated;

create or replace function public.get_contact_email(p_user uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then
    return null;
  end if;
  if v_me = p_user or public.is_admin()
    or exists (
      select 1 from public.intro_requests i
      where i.status = 'accepted'
        and ((i.from_user = v_me and i.to_user = p_user) or (i.to_user = v_me and i.from_user = p_user))
    )
    or exists (
      select 1 from public.role_applications a
      join public.roles_posts r on r.id = a.role_post_id
      join public.venture_members vm on vm.venture_id = r.venture_id
      where a.status = 'accepted'
        and ((a.user_id = p_user and vm.user_id = v_me) or (a.user_id = v_me and vm.user_id = p_user))
    )
    or exists (
      select 1 from public.placements pl
      join public.briefs b on b.id = pl.brief_id
      join public.modules m on m.id = pl.module_id
      where pl.status in ('approved', 'agreement_pending', 'live', 'completed')
        and (
          v_me = pl.student_user_id
          or v_me = coalesce(pl.academic_id, m.owner_academic_id)
          or exists (select 1 from public.venture_members vm where vm.venture_id = b.venture_id and vm.user_id = v_me)
        )
        and (
          p_user = pl.student_user_id
          or p_user = coalesce(pl.academic_id, m.owner_academic_id)
          or exists (select 1 from public.venture_members vm where vm.venture_id = b.venture_id and vm.user_id = p_user)
        )
    )
    -- An assigned expert and the venture team they're helping
    or public.expert_connected(v_me, p_user)
  then
    return public.user_email(p_user);
  end if;
  return null;
end;
$$;

-- Experts (who may be from partner firms, not members) can see the ventures
-- and the request details they've been assigned.
create policy ventures_read_assigned_expert on public.ventures for select to authenticated using (
  exists (
    select 1 from public.expert_requests r join public.experts x on x.id = r.assigned_expert_id
    where r.venture_id = ventures.id and x.user_id = auth.uid()
  )
);

-- ---------------------------------------------------------------------------
-- Skills exchange
-- ---------------------------------------------------------------------------
create or replace function public.decide_expert(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare x public.experts;
begin
  if not public.is_admin() then
    raise exception 'Expert approval is done by the network team.' using errcode = '42501';
  end if;
  update public.experts set status = case when p_approve then 'approved' else 'declined' end
  where id = p_id returning * into x;
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  if p_approve then
    insert into public.user_roles (user_id, role, university_id, status, approved_by, approved_at)
    values (x.user_id, 'expert', x.university_id, 'approved', auth.uid(), now())
    on conflict do nothing;
    update public.user_roles set status = 'approved', approved_by = auth.uid(), approved_at = now()
    where user_id = x.user_id and role = 'expert' and status = 'pending';
  end if;
  perform public.enqueue_email(public.user_email(x.user_id),
    case when p_approve then 'You''re now a network expert' else 'About your expert application' end,
    'expert_decided',
    case when p_approve
      then 'Thank you. We''ll ask before matching you with a founder, and you can always say no.'
      else 'We couldn''t approve your application this time. Reply to this email if you''d like to talk about it.' end);
  perform public.log_action(case when p_approve then 'expert.approved' else 'expert.declined' end, 'expert', p_id::text);
  return case when p_approve then 'approved' else 'declined' end;
end;
$$;

create or replace function public.assign_expert(p_request uuid, p_expert uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.expert_requests; x public.experts;
begin
  if not public.is_admin() then
    raise exception 'Matching is done by the network team.' using errcode = '42501';
  end if;
  select * into x from public.experts where id = p_expert and status = 'approved';
  if not found then
    raise exception 'That expert isn''t available.' using errcode = 'P0001';
  end if;
  update public.expert_requests set assigned_expert_id = p_expert, status = 'assigned'
  where id = p_request and status in ('open', 'assigned') returning * into r;
  if not found then
    raise exception 'Request not found or already finished.' using errcode = 'P0002';
  end if;
  perform public.enqueue_email(public.user_email(x.user_id), 'A founder could use your help', 'expert_assigned',
    format('We''ve matched you with a founder who needs help with: %s. If you can''t take it, decline it in the members area and we''ll find someone else.', r.need));
  perform public.enqueue_email(public.user_email(r.requested_by), 'We''ve found an expert for you', 'expert_assigned',
    'We''ve matched you with an expert. You can now see their contact details on your venture page.');
  perform public.log_action('expert_request.assigned', 'expert_request', p_request::text, jsonb_build_object('expert', p_expert));
end;
$$;

-- The assigned expert can hand a request back.
create or replace function public.decline_expert_request(p_request uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.expert_requests r set status = 'open', assigned_expert_id = null
  where r.id = p_request and r.status = 'assigned'
    and exists (select 1 from public.experts x where x.id = r.assigned_expert_id and x.user_id = auth.uid());
  if not found then
    raise exception 'Request not found.' using errcode = 'P0002';
  end if;
  perform public.log_action('expert_request.declined', 'expert_request', p_request::text);
end;
$$;

-- The assigned expert finishes and logs their hours (for the reciprocal ledger).
create or replace function public.complete_expert_request(p_request uuid, p_hours numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.expert_requests; x public.experts; v_receiver uuid;
begin
  select * into r from public.expert_requests where id = p_request for update;
  select * into x from public.experts where id = r.assigned_expert_id;
  if r.id is null or x.user_id is distinct from auth.uid() then
    raise exception 'Request not found.' using errcode = 'P0002';
  end if;
  if r.status <> 'assigned' then
    raise exception 'This request isn''t in progress.' using errcode = 'P0001';
  end if;
  if p_hours is null or p_hours <= 0 or p_hours > 40 then
    raise exception 'Log between 0.5 and 40 hours.' using errcode = 'P0001';
  end if;
  select university_id into v_receiver from public.ventures where id = r.venture_id;
  insert into public.expert_hours (expert_id, request_id, hours, giver_university_id, receiver_university_id)
  values (x.id, p_request, p_hours, x.university_id, v_receiver);
  update public.expert_requests set status = 'done' where id = p_request;
  perform public.log_action('expert_request.done', 'expert_request', p_request::text, jsonb_build_object('hours', p_hours));
end;
$$;

-- Hours given and received per university (aggregate, so anyone signed in may see it).
create or replace function public.expert_hours_ledger()
returns table (university_id uuid, university text, hours_given numeric, hours_received numeric)
language sql stable security definer set search_path = '' as $$
  select u.id, u.name,
    coalesce((select sum(h.hours) from public.expert_hours h where h.giver_university_id = u.id), 0),
    coalesce((select sum(h.hours) from public.expert_hours h where h.receiver_university_id = u.id), 0)
  from public.universities u
  where u.is_member
  order by u.name;
$$;

-- ---------------------------------------------------------------------------
-- Events: who can register. Members for members' events, approved funder
-- partners for funders' events (their only access), anyone for public ones.
-- ---------------------------------------------------------------------------
create or replace function public.can_register_for_event(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event
      and (e.is_published or public.is_admin())
      and (
        'public' = any (e.audiences)
        or ('members' = any (e.audiences) and public.is_member())
        or ('funders' = any (e.audiences) and public.has_role('funder_partner'))
        or public.is_admin()
      )
  );
$$;
revoke execute on function public.can_register_for_event(uuid) from public, anon;
grant execute on function public.can_register_for_event(uuid) to authenticated;

drop policy registrations_member on public.event_registrations;
create policy registrations_member on public.event_registrations for insert to authenticated with check (
  user_id = auth.uid() and guest_email is null and public.can_register_for_event(event_id)
);

-- ---------------------------------------------------------------------------
-- Events: waiting list moves up, reminders
-- ---------------------------------------------------------------------------
alter table public.event_registrations add column if not exists reminder_sent_at timestamptz;

create or replace function public.promote_waitlist() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_next uuid; v_email text; v_title text;
begin
  -- Skip when the whole event is being deleted.
  if old.status <> 'registered' or not exists (select 1 from public.events where id = old.event_id) then
    return old;
  end if;
  select id into v_next from public.event_registrations
  where event_id = old.event_id and status = 'waitlist'
  order by created_at limit 1;
  if v_next is not null then
    update public.event_registrations set status = 'registered' where id = v_next
    returning coalesce(public.user_email(user_id), guest_email) into v_email;
    select title into v_title from public.events where id = old.event_id;
    if v_email is not null then
      perform public.enqueue_email(v_email, 'A place has come up', 'event_promoted',
        format('A place has come up at "%s" and it''s yours. If you can''t make it, cancel so someone else can go.', v_title));
    end if;
  end if;
  return old;
end;
$$;
create trigger event_registrations_promote after delete on public.event_registrations
  for each row execute function public.promote_waitlist();

-- Scheduled: remind people the day before.
create or replace function public.send_event_reminders() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; v_count int := 0;
begin
  for r in
    select er.id, coalesce(public.user_email(er.user_id), er.guest_email) as email, e.title, e.starts_at, e.venue
    from public.event_registrations er join public.events e on e.id = er.event_id
    where er.status = 'registered' and er.reminder_sent_at is null
      and e.starts_at between now() and now() + interval '26 hours'
  loop
    if r.email is not null then
      perform public.enqueue_email(r.email, format('Reminder: %s', r.title), 'event_reminder',
        format('See you at "%s" on %s at %s.', r.title, to_char(r.starts_at at time zone 'Europe/London', 'Dy DD Mon, HH24:MI'), coalesce(nullif(r.venue, ''), 'the venue in your confirmation')));
    end if;
    update public.event_registrations set reminder_sent_at = now() where id = r.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;
revoke execute on function public.send_event_reminders() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Founder stories: nothing is published without the founder's sign-off,
-- the university's IP check for staff ventures, and captions on video.
-- Enforced on the table itself, so it holds for every route, admins included.
-- ---------------------------------------------------------------------------
create or replace function public.guard_story_publish() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v public.ventures;
begin
  if new.status = 'published' then
    if new.venture_id is not null then
      select * into v from public.ventures where id = new.venture_id;
      if not new.founder_signoff then
        raise exception 'The founder hasn''t signed off this story yet.' using errcode = 'P0001';
      end if;
      if v.is_staff_venture and not v.ip_check_cleared then
        raise exception 'This venture uses university research. Record the IP check before publishing.' using errcode = 'P0001';
      end if;
    end if;
    if new.type in ('episode', 'clip') and not new.captions_confirmed then
      raise exception 'Confirm the video has captions before publishing.' using errcode = 'P0001';
    end if;
    if new.published_at is null then
      new.published_at := now();
    end if;
  end if;
  -- Any change to what the story says needs signing off again.
  if tg_op = 'UPDATE' and new.founder_signoff and old.founder_signoff
    and (new.title, new.summary, new.body, new.transcript, coalesce(new.youtube_id, ''))
      is distinct from (old.title, old.summary, old.body, old.transcript, coalesce(old.youtube_id, '')) then
    new.founder_signoff := false;
    new.founder_signoff_by := null;
    new.founder_signoff_at := null;
    if new.status = 'published' then
      raise exception 'Unpublish the story before changing it; the founder will need to sign off again.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
create trigger stories_guard before insert or update on public.stories
  for each row execute function public.guard_story_publish();

-- Only the founder (through sign_off_story) can sign a story off. Invoker, so it
-- sees whether the change comes from a signed-in client.
create or replace function public.guard_story_signoff() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_client_session() and new.founder_signoff
    and (tg_op = 'INSERT' or not old.founder_signoff
      or new.founder_signoff_by is distinct from old.founder_signoff_by) then
    raise exception 'Only the founder can sign off a story.' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger stories_signoff_guard before insert or update on public.stories
  for each row execute function public.guard_story_signoff();

-- Founders can read stories about their venture (drafts included) and sign them off.
create policy stories_read_venture on public.stories for select to authenticated using (
  venture_id is not null and public.is_venture_member(venture_id)
);

create or replace function public.sign_off_story(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.stories;
begin
  select * into s from public.stories where id = p_id for update;
  if not found or s.venture_id is null or not public.is_venture_member(s.venture_id) then
    raise exception 'Story not found.' using errcode = 'P0002';
  end if;
  if s.status <> 'ready' then
    raise exception 'This story isn''t waiting for your sign-off.' using errcode = 'P0001';
  end if;
  update public.stories set founder_signoff = true, founder_signoff_by = auth.uid(), founder_signoff_at = now() where id = p_id;
  perform public.log_action('story.signed_off', 'story', p_id::text);
end;
$$;

-- Admin moves a story to "ready" and asks the venture team to sign off.
create or replace function public.request_story_signoff(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.stories; m record;
begin
  if not public.is_admin() then
    raise exception 'Only the network team can do this.' using errcode = '42501';
  end if;
  update public.stories set status = 'ready' where id = p_id and status = 'draft' returning * into s;
  if not found then
    raise exception 'Story not found or not a draft.' using errcode = 'P0002';
  end if;
  for m in select vm.user_id from public.venture_members vm where vm.venture_id = s.venture_id loop
    perform public.enqueue_email(public.user_email(m.user_id), 'Please check your founder story', 'story_signoff',
      format('"%s" is ready. Please read it on your venture page and sign it off if you''re happy for it to be published.', s.title));
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Support referrals
-- ---------------------------------------------------------------------------
create or replace function public.route_referral(p_id uuid, p_routed_to text) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.support_referrals;
begin
  if not public.is_admin() then
    raise exception 'Only the network team can route requests.' using errcode = '42501';
  end if;
  update public.support_referrals set routed_to = p_routed_to, status = 'routed'
  where id = p_id returning * into r;
  if not found then
    raise exception 'Request not found.' using errcode = 'P0002';
  end if;
  perform public.enqueue_email(public.user_email(r.user_id), 'We''ve passed on your request', 'support_routed',
    format('We''ve passed your request to %s. They''ll be in touch directly.', p_routed_to));
  perform public.log_action('support.routed', 'support_referral', p_id::text, jsonb_build_object('to', p_routed_to));
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'public.decide_expert(uuid, boolean)', 'public.assign_expert(uuid, uuid)', 'public.decline_expert_request(uuid)',
    'public.complete_expert_request(uuid, numeric)', 'public.expert_hours_ledger()', 'public.sign_off_story(uuid)',
    'public.request_story_signoff(uuid)', 'public.route_referral(uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
