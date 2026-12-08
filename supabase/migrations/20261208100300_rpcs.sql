-- Founder Network: actions clients can call (Phase 2 set).
-- Each function checks who is calling before doing anything privileged.

-- ---------------------------------------------------------------------------
-- Contact details: released only to people with a reason to have them
-- ---------------------------------------------------------------------------
create or replace function public.get_contact_email(p_user uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then
    return null;
  end if;
  if v_me = p_user or public.is_admin()
    -- Accepted introduction, either direction
    or exists (
      select 1 from public.intro_requests i
      where i.status = 'accepted'
        and ((i.from_user = v_me and i.to_user = p_user) or (i.to_user = v_me and i.from_user = p_user))
    )
    -- Accepted role application: founder <-> applicant
    or exists (
      select 1 from public.role_applications a
      join public.roles_posts r on r.id = a.role_post_id
      join public.venture_members vm on vm.venture_id = r.venture_id
      where a.status = 'accepted'
        and ((a.user_id = p_user and vm.user_id = v_me) or (a.user_id = v_me and vm.user_id = p_user))
    )
    -- Approved placement: student, venture members and academic can reach each other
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
  then
    return public.user_email(p_user);
  end if;
  return null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Respond to an introduction request (recipient only)
-- ---------------------------------------------------------------------------
create or replace function public.respond_intro(p_id uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare r public.intro_requests;
begin
  select * into r from public.intro_requests where id = p_id for update;
  if not found or r.to_user <> auth.uid() then
    raise exception 'Introduction request not found.' using errcode = 'P0002';
  end if;
  if r.status <> 'pending' then
    raise exception 'This request has already been answered.' using errcode = 'P0001';
  end if;
  if r.expires_at < now() then
    update public.intro_requests set status = 'expired' where id = p_id;
    raise exception 'This request has expired.' using errcode = 'P0001';
  end if;

  update public.intro_requests
  set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_id;

  if p_accept then
    perform public.enqueue_email(
      public.user_email(r.from_user), 'Your introduction was accepted', 'intro_accepted',
      'Your introduction request was accepted. You can now see each other''s contact details in the network.',
      jsonb_build_object('intro_id', p_id));
    perform public.enqueue_email(
      public.user_email(r.to_user), 'You accepted an introduction', 'intro_accepted',
      'You accepted an introduction request. You can now see each other''s contact details in the network.',
      jsonb_build_object('intro_id', p_id));
  end if;
  perform public.log_action(
    case when p_accept then 'intro.accepted' else 'intro.declined' end, 'intro_request', p_id::text);
  return case when p_accept then 'accepted' else 'declined' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- Approve or decline a role request
--   * admins: any role
--   * university admins: academic requests for their own university
-- ---------------------------------------------------------------------------
create or replace function public.decide_role(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare r public.user_roles;
begin
  select * into r from public.user_roles where id = p_id for update;
  if not found then
    raise exception 'Role request not found.' using errcode = 'P0002';
  end if;
  if not (
    public.is_admin()
    or (r.role = 'academic' and public.is_uni_admin(r.university_id))
  ) then
    raise exception 'You can''t decide this request.' using errcode = '42501';
  end if;
  if r.user_id = auth.uid() and not public.is_admin() then
    raise exception 'You can''t approve your own request.' using errcode = '42501';
  end if;

  update public.user_roles
  set status = case when p_approve then 'approved' else 'declined' end,
      approved_by = auth.uid(), approved_at = now()
  where id = p_id;

  perform public.enqueue_email(
    public.user_email(r.user_id),
    case when p_approve then 'Your request was approved' else 'Your request was declined' end,
    'role_decided',
    format('Your request for the %s role was %s.', r.role, case when p_approve then 'approved' else 'declined' end),
    jsonb_build_object('role', r.role));
  perform public.log_action(
    case when p_approve then 'role.approved' else 'role.declined' end, 'user_role', p_id::text,
    jsonb_build_object('role', r.role, 'user', r.user_id));
  return case when p_approve then 'approved' else 'declined' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- Approve or decline a pending member (graduates)
--   * admins, or the university admin for the member's university
-- ---------------------------------------------------------------------------
create or replace function public.decide_member(p_user uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  select * into p from public.profiles where user_id = p_user for update;
  if not found then
    raise exception 'Member not found.' using errcode = 'P0002';
  end if;
  if not (public.is_admin() or public.is_uni_admin(p.university_id)) then
    raise exception 'You can''t decide this request.' using errcode = '42501';
  end if;
  if p.membership_status <> 'pending' then
    raise exception 'This person isn''t waiting for approval.' using errcode = 'P0001';
  end if;

  update public.profiles
  set membership_status = case when p_approve then 'approved' else 'not_member' end
  where user_id = p_user;

  perform public.enqueue_email(
    public.user_email(p_user),
    case when p_approve then 'Welcome to the network' else 'About your membership request' end,
    'member_decided',
    case when p_approve
      then 'Your membership has been approved. You can now complete your profile.'
      else 'We couldn''t approve your membership request. Reply to this email if you think that''s wrong.' end);
  perform public.log_action(
    case when p_approve then 'member.approved' else 'member.declined' end, 'profile', p_user::text);
  return case when p_approve then 'approved' else 'declined' end;
end;
$$;

-- Functions are executable by PUBLIC by default, so revoke first, then grant.
do $$
declare f text;
begin
  foreach f in array array[
    'public.get_contact_email(uuid)', 'public.respond_intro(uuid, boolean)',
    'public.decide_role(uuid, boolean)', 'public.decide_member(uuid, boolean)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
