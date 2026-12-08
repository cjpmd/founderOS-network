-- Founder Network: row-level security.
--
-- Principles
-- * RLS is enabled but not forced, so SECURITY DEFINER functions (owned by the
--   table owner) can do privileged work after their own checks.
-- * Nothing is readable unless a policy says so.
-- * Contact details never live in readable tables: emails stay in auth.users
--   and are released only through public.get_contact_email().
-- * Funder partners and other non-members get no access to people, ventures,
--   briefs or placements.
-- * State changes that matter (accepting an intro, approving roles) go through
--   SECURITY DEFINER functions in the next migration, not direct updates.

do $$
declare t text;
begin
  foreach t in array array[
    'universities', 'profiles', 'user_roles', 'ventures', 'venture_members', 'intro_requests',
    'trial_sprints', 'roles_posts', 'role_applications', 'reports', 'modules', 'module_enrolments',
    'briefs', 'match_suggestions', 'placements', 'placement_agreements', 'placement_checkins',
    'placement_feedback', 'credentials', 'experts', 'expert_requests', 'expert_hours', 'events',
    'event_registrations', 'stories', 'funder_interest', 'support_referrals', 'outbox', 'audit_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Table privileges (RLS still decides which rows).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.universities, public.events, public.stories to anon;
grant insert on public.funder_interest, public.event_registrations to anon;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------------
-- Universities: public
-- ---------------------------------------------------------------------------
create policy universities_read on public.universities for select to anon, authenticated using (true);
create policy universities_admin on public.universities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create policy profiles_read on public.profiles for select to authenticated using (
  user_id = auth.uid()
  or public.is_admin()
  or public.is_uni_admin(university_id)
  -- Members see other approved members who've chosen to be visible.
  or (public.is_member() and visible_in_browse and membership_status = 'approved')
  -- People connected to you can see your profile even if you're hidden.
  or exists (
    select 1 from public.intro_requests i
    where (i.from_user = auth.uid() and i.to_user = profiles.user_id)
       or (i.to_user = auth.uid() and i.from_user = profiles.user_id)
  )
  or exists (
    select 1 from public.role_applications a
    join public.roles_posts r on r.id = a.role_post_id
    where a.user_id = profiles.user_id and public.is_venture_member(r.venture_id)
  )
  or exists (
    select 1 from public.placements pl
    where pl.student_user_id = profiles.user_id and public.can_view_placement(pl.id)
  )
  or exists (
    select 1 from public.module_enrolments e
    where e.user_id = profiles.user_id and public.is_module_academic(e.module_id)
  )
);
create policy profiles_update_own on public.profiles for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
create policy user_roles_read on public.user_roles for select to authenticated using (
  user_id = auth.uid() or public.is_admin() or public.is_uni_admin(university_id)
);
create policy user_roles_request on public.user_roles for insert to authenticated with check (
  (user_id = auth.uid() and role <> 'admin') or public.is_admin()
);
create policy user_roles_admin on public.user_roles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy user_roles_admin_delete on public.user_roles for delete to authenticated
  using (public.is_admin() or (user_id = auth.uid() and status = 'pending'));

-- ---------------------------------------------------------------------------
-- Ventures
-- ---------------------------------------------------------------------------
create policy ventures_read on public.ventures for select to authenticated using (
  public.is_member() or public.is_admin() or public.is_uni_admin(university_id)
  or public.is_venture_member(id)
);
create policy ventures_create on public.ventures for insert to authenticated with check (
  public.is_member() or public.is_admin()
);
create policy ventures_update on public.ventures for update to authenticated
  using (public.is_venture_member(id) or public.is_admin())
  with check (public.is_venture_member(id) or public.is_admin());

create policy venture_members_read on public.venture_members for select to authenticated using (
  public.is_member() or public.is_admin() or public.is_venture_member(venture_id)
);
create policy venture_members_manage on public.venture_members for all to authenticated
  using (public.is_admin() or exists (
    select 1 from public.ventures v where v.id = venture_id and v.owner_user_id = auth.uid()))
  with check (public.is_admin() or exists (
    select 1 from public.ventures v where v.id = venture_id and v.owner_user_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- Intro requests: sender and recipient only. Responding is an RPC.
-- ---------------------------------------------------------------------------
create policy intro_requests_read on public.intro_requests for select to authenticated using (
  from_user = auth.uid() or to_user = auth.uid() or public.is_admin()
);
create policy intro_requests_send on public.intro_requests for insert to authenticated with check (
  from_user = auth.uid()
  and public.is_member()
  and exists (
    select 1 from public.profiles p
    where p.user_id = to_user and p.visible_in_browse and p.membership_status = 'approved'
  )
);

create policy trial_sprints_read on public.trial_sprints for select to authenticated using (
  auth.uid() = any (member_ids) or public.is_admin()
);
create policy trial_sprints_create on public.trial_sprints for insert to authenticated with check (
  public.is_member() and auth.uid() = any (member_ids) and created_by = auth.uid()
);
create policy trial_sprints_update on public.trial_sprints for update to authenticated
  using (auth.uid() = any (member_ids) or public.is_admin())
  with check (auth.uid() = any (member_ids) or public.is_admin());

-- ---------------------------------------------------------------------------
-- Roles board
-- ---------------------------------------------------------------------------
create policy roles_posts_read on public.roles_posts for select to authenticated using (
  (moderation_status = 'approved' and public.is_member())
  or public.is_venture_member(venture_id) or public.is_admin()
);
create policy roles_posts_write on public.roles_posts for insert to authenticated with check (
  public.is_venture_member(venture_id) and public.is_member()
);
create policy roles_posts_update on public.roles_posts for update to authenticated
  using (public.is_venture_member(venture_id) or public.is_admin())
  with check (public.is_venture_member(venture_id) or public.is_admin());
create policy roles_posts_delete on public.roles_posts for delete to authenticated
  using (public.is_venture_member(venture_id) or public.is_admin());

create policy role_applications_read on public.role_applications for select to authenticated using (
  user_id = auth.uid() or public.is_admin()
  or exists (select 1 from public.roles_posts r where r.id = role_post_id and public.is_venture_member(r.venture_id))
);
create policy role_applications_apply on public.role_applications for insert to authenticated with check (
  user_id = auth.uid() and public.is_member() and status = 'pending'
  and exists (select 1 from public.roles_posts r where r.id = role_post_id and r.moderation_status = 'approved')
);

create policy reports_create on public.reports for insert to authenticated with check (
  reported_by = auth.uid() and status = 'open'
);
create policy reports_read on public.reports for select to authenticated using (
  reported_by = auth.uid() or public.is_admin()
);
create policy reports_admin on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Modules and enrolments
-- ---------------------------------------------------------------------------
create policy modules_read on public.modules for select to authenticated using (
  public.is_admin()
  or public.is_uni_admin(university_id)
  or public.has_role('academic', university_id)
  or (public.is_member() and university_id = public.my_university_id())
);
create policy modules_create on public.modules for insert to authenticated with check (
  public.is_admin() or public.is_uni_admin(university_id)
  or (public.has_role('academic', university_id) and owner_academic_id = auth.uid())
);
create policy modules_update on public.modules for update to authenticated
  using (public.is_admin() or public.is_uni_admin(university_id) or public.is_module_academic(id))
  with check (public.is_admin() or public.is_uni_admin(university_id) or public.is_module_academic(id));

create policy enrolments_read on public.module_enrolments for select to authenticated using (
  user_id = auth.uid() or public.is_admin() or public.is_module_academic(module_id)
  or public.is_uni_admin(public.module_university(module_id))
);
create policy enrolments_join on public.module_enrolments for insert to authenticated with check (
  user_id = auth.uid() and public.is_member()
  and public.module_university(module_id) = public.my_university_id()
);
create policy enrolments_leave on public.module_enrolments for delete to authenticated using (
  user_id = auth.uid() or public.is_module_academic(module_id) or public.is_admin()
);

-- ---------------------------------------------------------------------------
-- Briefs, suggestions, placements
-- ---------------------------------------------------------------------------
create policy briefs_read on public.briefs for select to authenticated using (public.can_view_brief(id));
create policy briefs_create on public.briefs for insert to authenticated with check (
  public.is_venture_member(venture_id) and public.is_member() and contact_user_id = auth.uid()
);
create policy briefs_update on public.briefs for update to authenticated
  using (public.is_venture_member(venture_id) or public.is_admin())
  with check (public.is_venture_member(venture_id) or public.is_admin());

create policy suggestions_read on public.match_suggestions for select to authenticated using (
  public.is_admin()
  or public.is_module_academic(module_id)
  or public.is_uni_admin(public.module_university(module_id))
  or (status = 'approved' and public.is_venture_member(public.brief_venture(brief_id)))
);

create policy placements_read on public.placements for select to authenticated using (
  public.can_view_placement(id)
);
create policy agreements_read on public.placement_agreements for select to authenticated using (
  public.can_view_placement(placement_id)
);
create policy checkins_read on public.placement_checkins for select to authenticated using (
  public.can_view_placement(placement_id)
);
-- Founder feedback informs the academic; the student doesn't see it.
create policy feedback_read on public.placement_feedback for select to authenticated using (
  public.is_admin()
  or exists (
    select 1 from public.placements pl
    where pl.id = placement_id
      and (pl.academic_id = auth.uid()
        or public.is_module_academic(pl.module_id)
        or public.is_uni_admin(public.module_university(pl.module_id))
        or public.is_venture_member(public.brief_venture(pl.brief_id)))
  )
);
create policy credentials_read on public.credentials for select to authenticated using (
  user_id = auth.uid() or public.is_admin()
  or exists (
    select 1 from public.placements pl
    where pl.id = placement_id
      and (public.is_module_academic(pl.module_id) or public.is_uni_admin(public.module_university(pl.module_id)))
  )
);

-- ---------------------------------------------------------------------------
-- Skills exchange
-- ---------------------------------------------------------------------------
create policy experts_read on public.experts for select to authenticated using (
  user_id = auth.uid() or public.is_admin()
  or (status = 'approved' and public.is_member())
);
create policy experts_apply on public.experts for insert to authenticated with check (user_id = auth.uid());
create policy experts_update on public.experts for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy expert_requests_read on public.expert_requests for select to authenticated using (
  public.is_admin() or public.is_venture_member(venture_id)
  or exists (select 1 from public.experts x where x.id = assigned_expert_id and x.user_id = auth.uid())
);
create policy expert_requests_create on public.expert_requests for insert to authenticated with check (
  requested_by = auth.uid() and public.is_venture_member(venture_id) and status = 'open'
  and assigned_expert_id is null
);
create policy expert_requests_admin on public.expert_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy expert_hours_read on public.expert_hours for select to authenticated using (
  public.is_admin()
  or exists (select 1 from public.experts x where x.id = expert_id and x.user_id = auth.uid())
  or public.is_uni_admin(giver_university_id) or public.is_uni_admin(receiver_university_id)
);
create policy expert_hours_log on public.expert_hours for insert to authenticated with check (
  exists (select 1 from public.experts x where x.id = expert_id and x.user_id = auth.uid() and x.status = 'approved')
);

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create policy events_read on public.events for select to anon, authenticated using (
  is_published or public.is_admin()
);
create policy events_admin on public.events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy registrations_read on public.event_registrations for select to authenticated using (
  user_id = auth.uid() or public.is_admin()
);
create policy registrations_member on public.event_registrations for insert to authenticated with check (
  user_id = auth.uid() and guest_email is null
);
create policy registrations_guest on public.event_registrations for insert to anon with check (
  user_id is null and guest_email is not null
  and exists (select 1 from public.events e where e.id = event_id and e.is_published and 'public' = any (e.audiences))
);
create policy registrations_cancel on public.event_registrations for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Stories: public once published
-- ---------------------------------------------------------------------------
create policy stories_read on public.stories for select to anon, authenticated using (
  status = 'published' or public.is_admin()
);
create policy stories_admin on public.stories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Funders and support
-- ---------------------------------------------------------------------------
create policy funder_interest_submit on public.funder_interest for insert to anon, authenticated with check (true);
create policy funder_interest_admin on public.funder_interest for select to authenticated using (public.is_admin());
create policy funder_interest_admin_update on public.funder_interest for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy support_create on public.support_referrals for insert to authenticated with check (user_id = auth.uid());
create policy support_read on public.support_referrals for select to authenticated using (
  user_id = auth.uid() or public.is_admin()
);
create policy support_admin on public.support_referrals for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Ops: admins only
-- ---------------------------------------------------------------------------
create policy outbox_admin on public.outbox for select to authenticated using (public.is_admin());
create policy audit_admin on public.audit_log for select to authenticated using (public.is_admin());

-- Internal functions are not callable by clients.
revoke execute on function public.enqueue_email(text, text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.log_action(text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.user_email(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
