create table if not exists public.admin_allowlist (
  email text primary key check (email = lower(email)),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_allowlist enable row level security;
revoke all on public.admin_allowlist from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_allowlist
    where email = lower(coalesce(auth.jwt() ->> 'email', '')) and active
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.experiences (
  id text primary key,
  slug text not null unique,
  title text not null,
  location text not null default 'Mount Jali, Kigali, Rwanda',
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  duration text not null default '',
  price_rwf bigint not null check (price_rwf >= 0),
  original_price_rwf bigint,
  featured_image text not null default '',
  images text[] not null default '{}',
  badges text[] not null default '{}',
  categories text[] not null default '{}',
  free_cancellation boolean not null default true,
  pickup_available boolean not null default false,
  description text not null default '',
  highlights text[] not null default '{}',
  detail jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiences enable row level security;
grant select on public.experiences to anon, authenticated;
grant insert, update, delete on public.experiences to authenticated;
create policy "Published experiences are public" on public.experiences
  for select to anon, authenticated using (is_published or public.is_admin());
create policy "Admins manage experiences" on public.experiences
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  experience_id text not null references public.experiences(id) on update cascade,
  tour_title text not null,
  package_id text not null default '',
  package_title text not null default '',
  departure_date date not null,
  departure_time text not null default '',
  adults integer not null check (adults >= 0),
  children integer not null default 0 check (children >= 0),
  total_travelers integer generated always as (adults + children) stored,
  total_price_rwf bigint not null default 0 check (total_price_rwf >= 0),
  lead_traveler jsonb not null,
  nationality text,
  pickup_location text,
  preferred_language text,
  preferred_language_other text,
  emergency_contact jsonb,
  special_requests text,
  status text not null default 'provisionally_held' check (status in ('confirmed','provisionally_held','completed','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('paid','pending','refunded','deposit_paid')),
  check_in_status text not null default 'not_arrived' check (check_in_status in ('not_arrived','checked_in','on_trail','completed','no_show')),
  assigned_guide_id text,
  assigned_guide_name text,
  special_req_acknowledged boolean not null default false,
  special_req_acknowledged_at timestamptz,
  special_req_acknowledged_by text,
  internal_notes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists bookings_departure_date_idx on public.bookings (departure_date);
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists bookings_experience_id_idx on public.bookings (experience_id);

alter table public.bookings enable row level security;
grant insert on public.bookings to anon, authenticated;
grant select, update, delete on public.bookings to authenticated;
create policy "Visitors can submit booking requests" on public.bookings
  for insert to anon, authenticated
  with check (status = 'provisionally_held' and payment_status = 'pending' and check_in_status = 'not_arrived');
create policy "Admins can view bookings" on public.bookings
  for select to authenticated using (public.is_admin());
create policy "Admins can update bookings" on public.bookings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete bookings" on public.bookings
  for delete to authenticated using (public.is_admin());

create or replace function public.prepare_booking_request()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  experience_row public.experiences%rowtype;
begin
  if auth.role() = 'anon' then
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
  end if;
  return new;
end;
$$;

drop trigger if exists prepare_booking_request on public.bookings;
create trigger prepare_booking_request
  before insert on public.bookings
  for each row execute function public.prepare_booking_request();

insert into public.experiences (
  id, slug, title, location, rating, review_count, duration, price_rwf,
  original_price_rwf, featured_image, images, badges, categories,
  free_cancellation, pickup_available, description, highlights, sort_order
) values
('tour-1','hiking','Hiking','Mount Jali, Kigali, Rwanda',4.90,184,'1.5 to 5 hours',33750,47250,'/images/tours/mount-jali-hiking.jpg',array['/images/tours/instagram/hiking/hiking-tip-01.jpg','/images/tours/mount-jali-hiking.jpg','/images/tours/mount-jali-summit.jpg'],array['Badge of Excellence','Top Rated'],array['Adventure & Outdoors','Hiking & Trails'],true,true,'Explore Mount Jali on a guided trail adventure featuring pine forest walks, panoramic 360° viewpoints overlooking Kigali, and complimentary refreshments.',array['Guided nature walk along scenic pine and eucalyptus ridge trails','Panoramic 360-degree viewpoints over Kigali city and rolling valleys','Complimentary snacks and refreshments at Camp & Explore Kigali','Experienced local guide with safety gear and walking sticks provided'],1),
('tour-2','camping','Camping','Mount Jali, Kigali, Rwanda',4.88,95,'Overnight (2 Days, 1 Night)',87750,108000,'/images/tours/instagram/camping/camp-site-01.jpg',array['/images/tours/instagram/camping/camp-site-01.jpg','/images/tours/mount-jali-camp.jpg'],array['Popular Pick'],array['Adventure & Outdoors'],true,false,'Escape the city with an immersive overnight camping retreat on Mount Jali. Cozy canvas tents, evening campfire stories, roasted treats, and glowing night vistas over Kigali.',array['Waterproof canvas tent setup with cozy sleeping mats and bedding','Evening campfire with spiced African tea and roasted snacks','Breathtaking night skyline views over illuminated Kigali','Sunrise hill walk and warm morning breakfast included'],2),
('tour-3','archery','Archery','Mount Jali, Kigali, Rwanda',4.85,64,'1 to 1.5 hours',33750,null,'/images/tours/archery.jpg',array['/images/tours/archery.jpg','/images/tours/mount-jali-forest.jpg'],array['Fun for Groups'],array['Adventure & Outdoors'],true,false,'Aim, focus, and have fun in the open mountain air. Learn archery fundamentals, proper bow handling, and take part in friendly target challenges with expert safety supervision.',array['Quality recurve bows, arrows, and arm-guard safety gear provided','Supervised target range with certified instructor guidance','Engaging scoring challenges and friendly team shootouts','Suitable for all skill levels from complete beginners to enthusiasts'],3),
('tour-4','movie-night','Movie Night','Mount Jali, Kigali, Rwanda',4.95,48,'3 hours (Evening)',27000,null,'/images/tours/instagram/movie-night/movie-night-screen-02.jpg',array['/images/tours/instagram/movie-night/movie-night-screen-02.jpg','/images/tours/movie-night.jpg','/images/tours/mount-jali-camp.jpg'],array['New Activity','Guest Favorite'],array['Entertainment & Leisure'],true,false,'Experience open-air cinema under the starry night sky on Mount Jali. Enjoy great films on a big outdoor screen with cozy blankets, cushions, hot spiced tea, popcorn, and city lights below.',array['Large outdoor HD projector screen with high-fidelity surround sound','Cozy open-air seating with plush floor cushions and warm blankets','Unlimited fresh warm popcorn and Rwandan spiced tea or hot chocolate','Stunning night views of twinkling Kigali city lights in the background'],4),
('tour-5','picnic','Picnic','Mount Jali, Kigali, Rwanda',4.93,112,'2 to 3 hours',47250,60750,'/images/tours/instagram/picnic/picnic-experience-01.jpg',array['/images/tours/instagram/picnic/picnic-experience-01.jpg','/images/tours/instagram/picnic/picnic-experience-02.jpg'],array['Guest Favorite'],array['Adventure & Outdoors'],true,false,'Unwind on scenic hillside lawns with an artisanal picnic setup: curated rugs, plush cushions, fresh local pastries, tropical fruit platters, and chilled beverages overlooking Kigali.',array['Curated bohemian aesthetic picnic setup overlooking Kigali skyline','Freshly baked pastries and seasonal tropical fruit platter','Chilled juices and Rwandan herbal iced teas included','Perfect for couples, friend groups, birthdays, and celebrations'],5),
('tour-6','painting','Painting','Mount Jali, Kigali, Rwanda',4.89,78,'2 hours',40500,null,'/images/tours/instagram/painting/painting-in-nature-02.jpg',array['/images/tours/instagram/painting/painting-in-nature-02.jpg','/images/tours/painting.jpg'],array['Creative Workshop'],array['Creative & Culture'],true,false,'Awaken your creativity in the open mountain air. Guided by a talented local artist, paint panoramic Mount Jali landscapes on canvas and take home your unique Rwandan keepsake.',array['Canvas, wooden easel, brushes, and acrylic paints all included','Step-by-step guidance suitable for complete beginners','Take home your personal completed canvas painting','Relaxing hilltop setting with tea and light refreshments'],6),
('tour-7','bicycle-ride','Bicycle Ride','Mount Jali, Kigali, Rwanda',4.82,62,'2 to 3 hours',40500,null,'/images/tours/instagram/bicycle-ride/bicycle-ride-mount-jali-01.jpg',array['/images/tours/instagram/bicycle-ride/bicycle-ride-mount-jali-01.jpg','/images/tours/bicycle-ride.jpg','/images/tours/mount-jali-forest.jpg'],array['Adventure Pick'],array['Adventure & Outdoors'],true,false,'Cycle along winding ridgelines, forest trails, and rural hamlets overlooking valleys. Routes are tailored to your pace with quality mountain bikes and helmet equipment.',array['Multi-gear mountain bikes and safety helmets included','Lead cycling guide with full mechanical support','Stunning valley vistas and scenic hillside photo stops','Hydration pack and fresh fruit refreshment breaks'],7)
on conflict (id) do nothing;

grant usage on schema public to anon, authenticated;
