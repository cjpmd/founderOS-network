-- Phase 4: co-founder matching, trial sprints, roles board, moderation.

-- Members can remove their own event registration (and register again later).
create policy registrations_delete_own on public.event_registrations for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Trial sprints: everyone in a sprint must already know the creator
-- (an accepted introduction, or both registered for the sprint's event).
-- ---------------------------------------------------------------------------
-- Lookup helper (definer, so it can see other people's registrations).
create or replace function public.sprint_connection_ok(p_me uuid, p_other uuid, p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.intro_requests i
    where i.status = 'accepted'
      and ((i.from_user = p_me and i.to_user = p_other) or (i.to_user = p_me and i.from_user = p_other))
  ) or (
    p_event is not null
    and exists (select 1 from public.event_registrations r where r.event_id = p_event and r.user_id = p_me and r.status = 'registered')
    and exists (select 1 from public.event_registrations r where r.event_id = p_event and r.user_id = p_other and r.status = 'registered')
  );
$$;
revoke execute on function public.sprint_connection_ok(uuid, uuid, uuid) from public, anon;
grant execute on function public.sprint_connection_ok(uuid, uuid, uuid) to authenticated;

-- Invoker trigger, so current_user tells us whether a client is writing.
create or replace function public.guard_trial_sprint() returns trigger
language plpgsql as $$
declare v_other uuid;
begin
  if not public.is_client_session() then
    return new;
  end if;
  new.created_by := auth.uid();
  new.outcome := 'pending';
  if not (auth.uid() = any (new.member_ids)) then
    raise exception 'You must be part of the sprint.' using errcode = '42501';
  end if;
  if (select count(distinct m) from unnest(new.member_ids) m) <> cardinality(new.member_ids) then
    raise exception 'Each person can only be listed once.' using errcode = 'P0001';
  end if;
  foreach v_other in array new.member_ids loop
    continue when v_other = auth.uid();
    if not public.sprint_connection_ok(auth.uid(), v_other, new.event_id) then
      raise exception 'You can only start a sprint with people you''ve been introduced to or met at the same event.'
        using errcode = 'P0001';
    end if;
  end loop;
  return new;
end;
$$;
create trigger trial_sprints_guard before insert on public.trial_sprints
  for each row execute function public.guard_trial_sprint();

-- ---------------------------------------------------------------------------
-- Intro expiry (run on a schedule; also safe to call any time)
-- ---------------------------------------------------------------------------
create or replace function public.expire_intro_requests() returns int
language sql security definer set search_path = '' as $$
  with done as (
    update public.intro_requests set status = 'expired'
    where status = 'pending' and expires_at < now()
    returning 1
  )
  select count(*)::int from done;
$$;
revoke execute on function public.expire_intro_requests() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Roles board: founders accept or decline applications
-- ---------------------------------------------------------------------------
create or replace function public.respond_application(p_id uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  a public.role_applications;
  r public.roles_posts;
begin
  select * into a from public.role_applications where id = p_id for update;
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  select * into r from public.roles_posts where id = a.role_post_id;
  if not public.is_venture_member(r.venture_id) then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  if a.status <> 'pending' then
    raise exception 'This application has already been answered.' using errcode = 'P0001';
  end if;

  update public.role_applications
  set status = case when p_accept then 'accepted' else 'declined' end
  where id = p_id;

  perform public.enqueue_email(
    public.user_email(a.user_id),
    case when p_accept then 'Your application was accepted' else 'About your application' end,
    'application_decided',
    case when p_accept
      then format('Your application for "%s" was accepted. You can now see the founder''s contact details in the network.', r.title)
      else format('Your application for "%s" wasn''t taken forward this time.', r.title) end,
    jsonb_build_object('role_post_id', r.id));
  perform public.log_action(
    case when p_accept then 'application.accepted' else 'application.declined' end, 'role_application', p_id::text);
  return case when p_accept then 'accepted' else 'declined' end;
end;
$$;

create or replace function public.withdraw_application(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.role_applications set status = 'withdrawn'
  where id = p_id and user_id = auth.uid() and status = 'pending';
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Moderation (network team)
-- ---------------------------------------------------------------------------
create or replace function public.moderate_role_post(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare r public.roles_posts;
begin
  if not public.is_admin() then
    raise exception 'Moderation is done by the network team.' using errcode = '42501';
  end if;
  update public.roles_posts
  set moderation_status = case when p_approve then 'approved' else 'rejected' end
  where id = p_id
  returning * into r;
  if not found then
    raise exception 'Post not found.' using errcode = 'P0002';
  end if;
  perform public.enqueue_email(
    public.user_email(r.created_by),
    case when p_approve then 'Your role is live' else 'About your role post' end,
    'role_post_moderated',
    case when p_approve
      then format('"%s" is now on the roles board.', r.title)
      else format('"%s" wasn''t approved. Reply to this email to find out why.', r.title) end);
  perform public.log_action(
    case when p_approve then 'role_post.approved' else 'role_post.rejected' end, 'roles_post', p_id::text);
  return case when p_approve then 'approved' else 'rejected' end;
end;
$$;

create or replace function public.resolve_report(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Only the network team can resolve reports.' using errcode = '42501';
  end if;
  if p_status not in ('actioned', 'dismissed') then
    raise exception 'Unknown status.' using errcode = 'P0001';
  end if;
  update public.reports set status = p_status where id = p_id;
  perform public.log_action('report.' || p_status, 'report', p_id::text);
end;
$$;

-- Let the network team hide a profile that breaks the rules.
create or replace function public.hide_profile(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Only the network team can do this.' using errcode = '42501';
  end if;
  update public.profiles set visible_in_browse = false where user_id = p_user;
  perform public.log_action('profile.hidden', 'profile', p_user::text);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.respond_application(uuid, boolean)', 'public.withdraw_application(uuid)',
    'public.moderate_role_post(uuid, boolean)', 'public.resolve_report(uuid, text)',
    'public.hide_profile(uuid)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;

-- After a sprint starts, members can only record the outcome.
create or replace function public.guard_trial_sprint_update() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if new.member_ids is distinct from old.member_ids
      or new.event_id is distinct from old.event_id
      or new.starts_on is distinct from old.starts_on
      or new.created_by is distinct from old.created_by then
      raise exception 'Only the outcome of a sprint can be changed.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger trial_sprints_update_guard before update on public.trial_sprints
  for each row execute function public.guard_trial_sprint_update();
