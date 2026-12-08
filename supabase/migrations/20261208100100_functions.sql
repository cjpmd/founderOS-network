-- Founder Network: helper functions, guard triggers and the sign-up trigger.
--
-- Helper functions are SECURITY DEFINER so RLS policies can call them without
-- recursion. They use an empty search_path and fully qualified names.
--
-- Guard triggers block members from changing protected columns directly.
-- They only apply when the session role is `authenticated` or `anon`, so
-- SECURITY DEFINER functions (which run as the table owner) and admins can
-- still make the change through the proper route.

-- ---------------------------------------------------------------------------
-- Who is asking?
-- ---------------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role = 'admin' and r.status = 'approved'
  );
$$;

create or replace function public.has_role(p_role text, p_university uuid default null) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = p_role
      and r.status = 'approved'
      and (p_university is null or r.university_id = p_university)
  );
$$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid()
      and p.membership_status = 'approved'
      and p.adult_confirmed_at is not null
      and p.affiliation in ('student', 'staff', 'graduate')
  );
$$;

create or replace function public.my_university_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.university_id from public.profiles p where p.user_id = auth.uid();
$$;

create or replace function public.is_uni_admin(p_university uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_university is not null and public.has_role('university_admin', p_university);
$$;

create or replace function public.is_venture_member(p_venture uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.venture_members vm
    where vm.venture_id = p_venture and vm.user_id = auth.uid()
  );
$$;

create or replace function public.is_module_academic(p_module uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.modules m
    where m.id = p_module
      and m.owner_academic_id = auth.uid()
      and public.has_role('academic', m.university_id)
  );
$$;

create or replace function public.module_university(p_module uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.university_id from public.modules m where m.id = p_module;
$$;

create or replace function public.is_confirmed_on_module(p_module uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.module_enrolments e
    where e.module_id = p_module and e.user_id = auth.uid() and e.confirmed_by_academic
  );
$$;

create or replace function public.brief_venture(p_brief uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select b.venture_id from public.briefs b where b.id = p_brief;
$$;

create or replace function public.can_view_brief(p_brief uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select
    public.is_admin()
    or public.is_venture_member(public.brief_venture(p_brief))
    -- Academics and university admins see briefs suggested for their modules.
    or exists (
      select 1 from public.match_suggestions s
      where s.brief_id = p_brief
        and (public.is_module_academic(s.module_id) or public.is_uni_admin(public.module_university(s.module_id)))
    )
    -- University admins see briefs from ventures at their university.
    or exists (
      select 1 from public.briefs b join public.ventures v on v.id = b.venture_id
      where b.id = p_brief and public.is_uni_admin(v.university_id)
    )
    -- Students see open, moderated briefs approved for a module they're confirmed on.
    or (
      public.is_member()
      and exists (
        select 1 from public.briefs b
        join public.match_suggestions s on s.brief_id = b.id and s.status = 'approved'
        where b.id = p_brief
          and b.status in ('open', 'placed')
          and b.moderation_status = 'approved'
          and public.is_confirmed_on_module(s.module_id)
      )
    )
    -- Placement participants keep access to the brief.
    or exists (
      select 1 from public.placements pl
      where pl.brief_id = p_brief and pl.student_user_id = auth.uid()
    );
$$;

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
        or public.is_venture_member(public.brief_venture(pl.brief_id))
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- Internal: mocked email and audit log (not callable by clients)
-- ---------------------------------------------------------------------------
create or replace function public.enqueue_email(
  p_to text, p_subject text, p_template text, p_body text, p_payload jsonb default '{}'::jsonb
) returns void
language sql security definer set search_path = '' as $$
  insert into public.outbox (to_email, subject, template, body, payload)
  values (p_to, p_subject, p_template, p_body, p_payload);
$$;

create or replace function public.log_action(
  p_action text, p_target_type text, p_target_id text, p_meta jsonb default '{}'::jsonb
) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor, action, target_type, target_id, meta)
  values (auth.uid(), p_action, p_target_type, p_target_id, p_meta);
$$;

create or replace function public.user_email(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select u.email::text from auth.users u where u.id = p_user;
$$;

-- ---------------------------------------------------------------------------
-- Sign-up: create a profile for every new auth user
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(coalesce(new.email, ''));
  v_domain text := split_part(lower(coalesce(new.email, '')), '@', 2);
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_adult boolean := coalesce((v_meta ->> 'adult_confirmed')::boolean, false);
  v_requested text := v_meta ->> 'affiliation';
  v_uni uuid;
  v_aff text;
  v_status text;
  v_grad_year int;
begin
  -- Longest matching university domain wins (students.x.example beats x.example).
  select u.id, d.aff into v_uni, v_aff
  from public.universities u
  cross join lateral (
    select unnest(u.staff_domains) as base, 'staff'::text as aff
    union all
    select unnest(u.student_domains), 'student'
  ) d
  where u.is_member and (v_domain = d.base or v_domain like '%.' || d.base)
  order by length(d.base) desc
  limit 1;

  if v_uni is not null and coalesce(v_requested, v_aff) <> 'graduate' then
    v_status := case when v_adult then 'approved' else 'not_member' end;
  elsif v_requested = 'graduate' then
    v_aff := 'graduate';
    select u.id into v_uni from public.universities u
    where u.slug = v_meta ->> 'university_slug' and u.is_member;
    v_grad_year := nullif(v_meta ->> 'graduation_year', '')::int;
    v_status := case
      when v_adult and v_uni is not null and v_grad_year is not null
        and v_grad_year between extract(year from now())::int - 3 and extract(year from now())::int
      then 'pending'
      else 'not_member'
    end;
  else
    -- Experts from partner firms, funders and anyone else: an account, but not a member.
    v_aff := 'partner';
    v_uni := null;
    v_status := 'not_member';
  end if;

  insert into public.profiles (
    user_id, display_name, university_id, affiliation, membership_status,
    graduation_year, adult_confirmed_at
  ) values (
    new.id,
    coalesce(nullif(v_meta ->> 'display_name', ''), split_part(v_email, '@', 1)),
    v_uni,
    v_aff,
    v_status,
    v_grad_year,
    case when v_adult then now() end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Guard triggers
-- ---------------------------------------------------------------------------
create or replace function public.is_client_session() returns boolean
language sql stable as $$
  select current_user in ('authenticated', 'anon');
$$;

create or replace function public.guard_profiles() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if new.user_id is distinct from old.user_id
      or new.university_id is distinct from old.university_id
      or new.affiliation is distinct from old.affiliation
      or new.membership_status is distinct from old.membership_status
      or new.graduation_year is distinct from old.graduation_year
      or new.adult_confirmed_at is distinct from old.adult_confirmed_at then
      raise exception 'These profile fields can only be changed by the network team.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profiles();

create or replace function public.guard_user_roles() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    new.status := 'pending';
    new.approved_by := null;
    new.approved_at := null;
  end if;
  return new;
end;
$$;
create trigger user_roles_guard before insert on public.user_roles
  for each row execute function public.guard_user_roles();

create or replace function public.guard_ventures() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.ip_check_cleared := false;
      new.ip_checked_by := null;
      new.ip_checked_at := null;
      new.owner_user_id := auth.uid();
    elsif new.ip_check_cleared is distinct from old.ip_check_cleared
      or new.ip_checked_by is distinct from old.ip_checked_by
      or new.ip_checked_at is distinct from old.ip_checked_at
      or new.owner_user_id is distinct from old.owner_user_id
      or (old.is_staff_venture and not new.is_staff_venture) then
      raise exception 'IP checks and ownership can only be changed by the network team.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger ventures_guard before insert or update on public.ventures
  for each row execute function public.guard_ventures();

create or replace function public.add_venture_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.venture_members (venture_id, user_id, role_title)
  values (new.id, new.owner_user_id, 'Founder')
  on conflict do nothing;
  return new;
end;
$$;
create trigger ventures_add_owner after insert on public.ventures
  for each row execute function public.add_venture_owner();

-- Roles posts and briefs: members can't moderate or move status themselves,
-- and any content edit sends the post back to moderation.
create or replace function public.guard_moderated() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.moderation_status := 'pending';
      new.created_by := auth.uid();
      if tg_table_name = 'briefs' then
        new.status := 'draft';
      end if;
    else
      if new.moderation_status is distinct from old.moderation_status then
        raise exception 'Moderation is done by the network team.' using errcode = '42501';
      end if;
      -- Nested on purpose: plpgsql can't reference new.status on tables without it.
      if tg_table_name = 'briefs' then
        if new.status is distinct from old.status then
          raise exception 'Use the brief actions to change its status.' using errcode = '42501';
        end if;
      end if;
      new.moderation_status := 'pending';
    end if;
  end if;
  return new;
end;
$$;
create trigger roles_posts_guard before insert or update on public.roles_posts
  for each row execute function public.guard_moderated();
create trigger briefs_guard before insert or update on public.briefs
  for each row execute function public.guard_moderated();

-- Intro requests: always start pending, max 10 a week per sender.
create or replace function public.guard_intro_requests() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  new.status := 'pending';
  new.responded_at := null;
  new.expires_at := now() + interval '21 days';
  select count(*) into v_count from public.intro_requests
  where from_user = new.from_user and created_at > now() - interval '7 days';
  if v_count >= 10 then
    raise exception 'You can send up to 10 introduction requests a week.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger intro_requests_guard before insert on public.intro_requests
  for each row execute function public.guard_intro_requests();

create or replace function public.guard_enrolments() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    new.confirmed_by_academic := false;
    new.confirmed_at := null;
  end if;
  return new;
end;
$$;
create trigger module_enrolments_guard before insert on public.module_enrolments
  for each row execute function public.guard_enrolments();

create or replace function public.guard_pending_status() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin() then
    if tg_table_name = 'experts' then
      new.status := 'pending';
    elsif tg_table_name = 'funder_interest' then
      new.status := 'new';
    elsif tg_table_name = 'support_referrals' then
      new.status := 'new';
      new.routed_to := '';
    end if;
  end if;
  return new;
end;
$$;
create trigger experts_guard before insert on public.experts
  for each row execute function public.guard_pending_status();
create trigger funder_interest_guard before insert on public.funder_interest
  for each row execute function public.guard_pending_status();
create trigger support_referrals_guard before insert on public.support_referrals
  for each row execute function public.guard_pending_status();

create or replace function public.guard_expert_updates() returns trigger
language plpgsql as $$
begin
  if public.is_client_session() and not public.is_admin()
    and new.status is distinct from old.status then
    raise exception 'Expert approval is done by the network team.' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger experts_update_guard before update on public.experts
  for each row execute function public.guard_expert_updates();

-- Event capacity: extra registrations go on the waitlist.
create or replace function public.event_capacity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_capacity int; v_taken int;
begin
  select capacity into v_capacity from public.events where id = new.event_id;
  if v_capacity is not null then
    select count(*) into v_taken from public.event_registrations
    where event_id = new.event_id and status = 'registered';
    if v_taken >= v_capacity then
      new.status := 'waitlist';
    else
      new.status := 'registered';
    end if;
  else
    new.status := 'registered';
  end if;
  return new;
end;
$$;
create trigger event_registrations_capacity before insert on public.event_registrations
  for each row execute function public.event_capacity();
