drop policy if exists "Published experiences are public" on public.experiences;
drop policy if exists "Admins manage experiences" on public.experiences;
drop policy if exists "Admins can view bookings" on public.bookings;
drop policy if exists "Admins can update bookings" on public.bookings;
drop policy if exists "Admins can delete bookings" on public.bookings;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admin_allowlist
    where email = lower(coalesce(auth.jwt() ->> 'email', '')) and active
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
drop function public.is_admin();

create policy "Public and admin experience reads" on public.experiences
  for select to anon, authenticated using (is_published or private.is_admin());
create policy "Admins insert experiences" on public.experiences
  for insert to authenticated with check (private.is_admin());
create policy "Admins update experiences" on public.experiences
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins delete experiences" on public.experiences
  for delete to authenticated using (private.is_admin());

create policy "Admins can view bookings" on public.bookings
  for select to authenticated using (private.is_admin());
create policy "Admins can update bookings" on public.bookings
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins can delete bookings" on public.bookings
  for delete to authenticated using (private.is_admin());

create policy "No direct admin allowlist access" on public.admin_allowlist
  for all to anon, authenticated using (false) with check (false);
