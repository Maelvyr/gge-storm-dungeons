-- Public read views must honor the caller's privileges and RLS.
alter view public.v_storm_forts set (security_invoker = true);
alter view public.v_storm_isles set (security_invoker = true);
alter view public.v_storm_meta set (security_invoker = true);
alter view public.v_dungeons set (security_invoker = true);
alter view public.v_dungeons_meta set (security_invoker = true);
alter view public.v_dungeons_history set (security_invoker = true);
alter view public.v_players set (security_invoker = true);

grant select on
  public.alliances,
  public.players,
  public.storm_meta,
  public.storm_forts,
  public.storm_isles,
  public.dungeons,
  public.dungeons_history
to anon, authenticated;

create policy "Public read alliances" on public.alliances for select to anon, authenticated using (true);
create policy "Public read players" on public.players for select to anon, authenticated using (true);
create policy "Public read storm_meta" on public.storm_meta for select to anon, authenticated using (true);
create policy "Public read storm_forts" on public.storm_forts for select to anon, authenticated using (true);
create policy "Public read storm_isles" on public.storm_isles for select to anon, authenticated using (true);
create policy "Public read dungeons" on public.dungeons for select to anon, authenticated using (true);
create policy "Public read dungeons_history" on public.dungeons_history for select to anon, authenticated using (true);

notify pgrst, 'reload schema';
