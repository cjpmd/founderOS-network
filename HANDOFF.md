# HANDOFF: things to do by hand before launch

Claude doesn't do any of these (no real keys, emails or deployments). They're listed in the order you'll need them. This list grows as later phases are built.

## Before anyone real signs in

1. **Confirm the email domains** for each university (staff and student). Update both:
   - `src/config/universities.ts`
   - the `universities` rows in the hosted database (and `scripts/generate-seed.mjs` if you want local demo data to match).
   The repo uses `.example` placeholders so nothing real can be emailed during development.
2. **Create the hosted Supabase project** (EU/London region). Then:
   - `npx supabase link --project-ref <ref>` and `npx supabase db push` to apply the migrations. **Don't load `seed.sql` into the hosted database**: it's demo data.
   - Auth → URL configuration: set the site URL and add `https://<your-domain>/auth/confirm` as a redirect URL.
   - Auth → Email: set up custom SMTP (for example Resend) on the network's own domain, with SPF, DKIM and DMARC, and edit the magic-link email template.
3. **Create the first network admin.** Sign in once on the live site, then in the Supabase SQL editor:
   ```sql
   insert into public.user_roles (user_id, role, status, approved_at)
   select id, 'admin', 'approved', now() from auth.users where email = '<your email>';
   ```
   After that, approve university contacts and everyone else in the app at `/app/approvals`.
4. **Environment variables** on the host: see `.env.example`. Keep `FOUNDEROS_INTEGRATION_ENABLED=false`.

## Legal and governance

5. Privacy notice, terms and accessibility statement (pages marked `TODO-LEGAL`).
6. A DPIA before launch (outline arrives in Phase 7).
7. Permission from each university before showing its logo (`SHOW_PARTNER_LOGOS`).
8. Conflict-of-interest declaration on the About page (who runs the network and their other interests).

## Hosting

9. Netlify (preferred) or Vercel: connect the repo, set the environment variables, add the domain. The build command is `npm run build`.

## Scheduled jobs

11. Run `select public.expire_intro_requests();` daily (Supabase cron) to expire unanswered introduction requests after 21 days.

13. Run `select public.flag_overdue_checkins();` daily to flag placements with overdue check-ins.
17. Run `select public.send_event_reminders();` hourly (or at least daily) to email reminders the day before each event.
21. Run `select public.process_inactive_accounts();` daily to warn and then delete accounts inactive for 12 months. Turn this on only after the privacy notice is live, and after a dry run: count who would be affected with `select count(*) from public.profiles where last_active_at < now() - interval '12 months';`.

## Credentials

14. Agree with each university how badges are issued. The site exports Open Badges 2.0 JSON for the university's own tool (Credly or Canvas Credentials) to issue. If the network ever issues badges itself, it needs a public verification page at `/credentials/<id>` first (the export already points there).

## Placements: legal and university processes

15. Learning agreement wording (`agreement_body` in the placements migration), the unpaid-work and minimum-wage notice, and the IP default: all `TODO-LEGAL`.
16. Confirm the on-site placement checks (insurance, health and safety, risk assessment) match each university's placement policy.

## Testing with real sign-in

12. With Supabase running locally, click through: sign in as a demo student, edit your profile, request an introduction, accept it as the other demo user (check `/dev/outbox`), post a role as a founder, approve it as the admin, apply and accept. Then the placement journey: register a module as the demo module leader, post a brief as a founder, approve it as the admin, add the module as a student, confirm them, approve the match, apply, approve, accept the agreement as all three, check in, give feedback, complete, claim and download the credential, and download the university register. Add Playwright tests for these once a CI Supabase is available.

## App emails

10. The app currently writes its own emails (introductions, approvals) to the `outbox` table instead of sending them. Before launch, a small job or Supabase Edge Function needs to send outbox rows through the email provider. This is planned for Phase 8.

## Experts, funders and support

18. Agree the support routes with the Centre for Entrepreneurship, the Legal Collaborative and Business Gateway (who receives referrals, and how). The list is in `src/app/admin/support/page.tsx`.
19. The funder interest form is public. Before launch, add rate limiting (for example in the hosting platform or a Supabase Edge Function) and, if spam appears, a CAPTCHA that respects privacy and accessibility.
20. Agree the expert code of conduct and conflict-of-interest wording with the CfE (`src/app/app/expert/expert-form.tsx`).

## Data protection

22. Complete `docs/network/dpia-outline.md` with the data protection officer, and settle the `TODO-LEGAL` items in `docs/network/data-map.md`: the controller arrangement, and retention for placements, guests, funder interest, the outbox and the audit log.
23. If someone asks by email to be deleted, an admin runs `select public.delete_user_account('<user id>', 'request by email');` in the Supabase SQL editor. Find the ID on the Members admin page or in `auth.users`.
