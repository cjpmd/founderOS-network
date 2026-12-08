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

## Testing with real sign-in

12. With Supabase running locally, click through: sign in as a demo student, edit your profile, request an introduction, accept it as the other demo user (check `/dev/outbox`), post a role as a founder, approve it as the admin, apply and accept. Add Playwright tests for these once a CI Supabase is available.

## App emails

10. The app currently writes its own emails (introductions, approvals) to the `outbox` table instead of sending them. Before launch, a small job or Supabase Edge Function needs to send outbox rows through the email provider. This is planned for Phase 8.
