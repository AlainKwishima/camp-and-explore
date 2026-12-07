create policy "Admins can create bookings" on public.bookings
  for insert to authenticated
  with check (private.is_admin());

create or replace function public.prepare_booking_request()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  experience_row public.experiences%rowtype;
  admin_booking boolean := coalesce(auth.jwt() ->> 'role', '') = 'authenticated'
    and private.is_admin();
begin
  if new.adults + new.children < 1 or new.adults + new.children > 30 then
    raise exception 'Guest count must be between 1 and 30';
  end if;

  if admin_booking then
    select * into experience_row from public.experiences where id = new.experience_id;
  else
    select * into experience_row from public.experiences
      where id = new.experience_id and is_published;
  end if;

  if not found then
    raise exception 'This experience is not available for booking';
  end if;

  new.tour_title := experience_row.title;
  new.total_price_rwf := experience_row.price_rwf * new.adults
    + round(experience_row.price_rwf * 0.75)::bigint * new.children;

  if not admin_booking then
    new.status := 'provisionally_held';
    new.payment_status := 'pending';
    new.check_in_status := 'not_arrived';
    new.assigned_guide_id := null;
    new.assigned_guide_name := null;
    new.special_req_acknowledged := false;
    new.special_req_acknowledged_at := null;
    new.special_req_acknowledged_by := null;
    new.internal_notes := '[]'::jsonb;
    new.emergency_contact := null;
  end if;

  return new;
end;
$$;
