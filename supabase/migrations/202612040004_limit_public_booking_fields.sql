revoke insert on public.bookings from anon, authenticated;
grant insert (
  booking_code, experience_id, tour_title, package_id, package_title,
  departure_date, departure_time, adults, children, total_price_rwf,
  lead_traveler, nationality, pickup_location, preferred_language,
  preferred_language_other, special_requests, status, payment_status, check_in_status
) on public.bookings to anon, authenticated;

create or replace function public.prepare_booking_request()
returns trigger language plpgsql set search_path = ''
as $$
declare
  experience_row public.experiences%rowtype;
begin
  select * into experience_row from public.experiences
    where id = new.experience_id and is_published;
  if not found then
    raise exception 'This experience is not available for booking';
  end if;
  if new.adults + new.children < 1 or new.adults + new.children > 30 then
    raise exception 'Guest count must be between 1 and 30';
  end if;
  new.tour_title := experience_row.title;
  new.total_price_rwf := experience_row.price_rwf * new.adults
    + round(experience_row.price_rwf * 0.75)::bigint * new.children;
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
  return new;
end;
$$;
