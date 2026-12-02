-- One tiny row per dataset. The collector updates it after a successful scan;
-- the frontend subscribes to this table through Supabase Realtime.
create table if not exists public.sync_events (
  key text primary key,
  updated_at timestamptz not null default now()
);

alter table public.sync_events enable row level security;

-- Realtime still needs SELECT for anon. No write policies or grants.
revoke all on table public.sync_events from anon, authenticated;
grant select on table public.sync_events to anon, authenticated;

drop policy if exists "Public read sync events" on public.sync_events;
create policy "Public read sync events"
  on public.sync_events
  for select
  to anon, authenticated
  using (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'sync_events'
  ) then
    alter publication supabase_realtime add table public.sync_events;
  end if;
end
$$;
