-- 0005 exposed the base tables to anon so the security_invoker views could read them.
-- Public reads must stay on the curated views; base tables stay private.
alter view public.v_storm_forts set (security_invoker = false, security_barrier = true);
alter view public.v_storm_isles set (security_invoker = false, security_barrier = true);
alter view public.v_storm_meta set (security_invoker = false, security_barrier = true);
alter view public.v_dungeons set (security_invoker = false, security_barrier = true);
alter view public.v_dungeons_meta set (security_invoker = false, security_barrier = true);
alter view public.v_dungeons_history set (security_invoker = false, security_barrier = true);
alter view public.v_players set (security_invoker = false, security_barrier = true);

revoke all on table
  public.alliances,
  public.players,
  public.storm_meta,
  public.storm_forts,
  public.storm_isles,
  public.dungeons,
  public.dungeons_history
from anon, authenticated;

drop policy if exists "Public read alliances" on public.alliances;
drop policy if exists "Public read players" on public.players;
drop policy if exists "Public read storm_meta" on public.storm_meta;
drop policy if exists "Public read storm_forts" on public.storm_forts;
drop policy if exists "Public read storm_isles" on public.storm_isles;
drop policy if exists "Public read dungeons" on public.dungeons;
drop policy if exists "Public read dungeons_history" on public.dungeons_history;

grant select on
  public.v_storm_forts,
  public.v_storm_isles,
  public.v_storm_meta,
  public.v_dungeons,
  public.v_dungeons_meta,
  public.v_dungeons_history,
  public.v_players
to anon, authenticated;

notify pgrst, 'reload schema';
