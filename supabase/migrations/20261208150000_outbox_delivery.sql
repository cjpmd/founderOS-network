-- Phase 8: delivering the outbox. A scheduled job claims queued emails,
-- sends them through the email provider and records the result. Only the
-- service role (server-side, never in the browser) can do this.

alter table public.outbox
  add column if not exists status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  add column if not exists attempts int not null default 0,
  add column if not exists locked_at timestamptz,
  add column if not exists sent_at timestamptz,
  add column if not exists provider text,
  add column if not exists last_error text;
create index if not exists outbox_queued on public.outbox (created_at) where status = 'queued';

-- Claims up to p_limit emails. A claim lasts 10 minutes, so a crashed run
-- doesn't lose them, and two runs at once never take the same email.
create or replace function public.claim_outbox(p_limit int default 50)
returns setof public.outbox
language sql security definer set search_path = '' as $$
  update public.outbox o set locked_at = now(), attempts = o.attempts + 1
  where o.id in (
    select id from public.outbox
    where status = 'queued' and attempts < 5 and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by created_at
    limit least(greatest(p_limit, 1), 200)
    for update skip locked
  )
  returning o.*;
$$;

create or replace function public.mark_outbox(p_id uuid, p_ok boolean, p_provider text, p_error text default null)
returns void
language sql security definer set search_path = '' as $$
  update public.outbox set
    status = case when p_ok then 'sent' when attempts >= 5 then 'failed' else 'queued' end,
    sent_at = case when p_ok then now() end,
    provider = p_provider,
    last_error = case when p_ok then null else left(p_error, 500) end,
    locked_at = null
  where id = p_id;
$$;

revoke execute on function public.claim_outbox(int) from public, anon, authenticated;
revoke execute on function public.mark_outbox(uuid, boolean, text, text) from public, anon, authenticated;
grant execute on function public.claim_outbox(int) to service_role;
grant execute on function public.mark_outbox(uuid, boolean, text, text) to service_role;
