-- Rhegium library - schema database
-- Da eseguire nel SQL Editor del progetto Supabase.

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Lettore',
  city text not null default '',
  bio text not null default '',
  latitude double precision,
  longitude double precision,
  location extensions.geography(Point, 4326),
  share_location boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint profiles_longitude_range check (longitude is null or longitude between -180 and 180),
  constraint profiles_coordinates_pair check ((latitude is null) = (longitude is null))
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  author text not null,
  publication_year integer,
  description text not null default '',
  cover_url text,
  thumbnail_url text,
  status text not null default 'published' check (status in ('draft', 'published', 'unavailable')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_title_not_empty check (length(trim(title)) > 0),
  constraint books_author_not_empty check (length(trim(author)) > 0),
  constraint books_year_range check (publication_year is null or publication_year between 0 and 3000)
);

create table if not exists public.loan_requests (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  book_title text not null,
  requester_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  requester_name text,
  owner_name text,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint loan_requests_not_self check (requester_id <> owner_id)
);

create table if not exists public.book_views (
  id bigint generated always as identity primary key,
  book_id uuid not null references public.books(id) on delete cascade,
  viewer_id uuid references public.profiles(id) on delete set null,
  viewed_at timestamptz not null default now()
);

create index if not exists books_owner_idx on public.books(owner_id);
create index if not exists books_category_idx on public.books(category_id);
create index if not exists books_status_created_idx on public.books(status, created_at desc);
create index if not exists loan_requests_owner_idx on public.loan_requests(owner_id, created_at desc);
create index if not exists loan_requests_requester_idx on public.loan_requests(requester_id, created_at desc);
create index if not exists book_views_book_idx on public.book_views(book_id);
create index if not exists profiles_location_gix on public.profiles using gist(location);

create or replace function public.set_profile_location()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
begin
  if new.latitude is null or new.longitude is null then
    new.location := null;
  else
    new.location := extensions.st_setsrid(extensions.st_makepoint(new.longitude, new.latitude), 4326)::extensions.geography;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_location_trigger on public.profiles;
create trigger profiles_location_trigger
before insert or update
on public.profiles
for each row execute function public.set_profile_location();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, city)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), 'Lettore'),
    coalesce(nullif(new.raw_user_meta_data->>'city', ''), '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.set_request_names()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_book_owner uuid;
  v_book_title text;
begin
  select owner_id, title into v_book_owner, v_book_title
  from public.books where id = new.book_id and status = 'published';
  if v_book_owner is null then
    raise exception 'Il libro non è disponibile';
  end if;
  new.requester_id := auth.uid();
  new.owner_id := v_book_owner;
  new.book_title := v_book_title;
  if new.requester_id = new.owner_id then
    raise exception 'Non puoi inviare una richiesta al tuo stesso libro';
  end if;
  select display_name into new.requester_name from public.profiles where id = new.requester_id;
  select display_name into new.owner_name from public.profiles where id = new.owner_id;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists loan_request_names_trigger on public.loan_requests;
create trigger loan_request_names_trigger
before insert on public.loan_requests
for each row execute function public.set_request_names();

insert into public.categories (name) values
  ('Romanzi'), ('Saggistica'), ('Storia'), ('Arte e fotografia'), ('Scienza'), ('Bambini e ragazzi'), ('Poesia'), ('Manuali')
on conflict (name) do nothing;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.books enable row level security;
alter table public.loan_requests enable row level security;
alter table public.book_views enable row level security;

drop policy if exists "profiles_read_own" on public.profiles;
create policy "profiles_read_own" on public.profiles
for select to authenticated using (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "categories_read_all" on public.categories;
create policy "categories_read_all" on public.categories
for select to anon, authenticated using (true);

drop policy if exists "books_read_published_or_owned" on public.books;
create policy "books_read_published_or_owned" on public.books
for select to anon, authenticated using (status = 'published' or owner_id = auth.uid());

drop policy if exists "books_insert_own" on public.books;
create policy "books_insert_own" on public.books
for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "books_update_own" on public.books;
create policy "books_update_own" on public.books
for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "books_delete_own" on public.books;
create policy "books_delete_own" on public.books
for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "requests_read_participants" on public.loan_requests;
create policy "requests_read_participants" on public.loan_requests
for select to authenticated using (requester_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "requests_insert_as_requester" on public.loan_requests;
create policy "requests_insert_as_requester" on public.loan_requests
for insert to authenticated with check (requester_id = auth.uid() and owner_id <> auth.uid());

drop policy if exists "requests_update_owner" on public.loan_requests;
create policy "requests_update_owner" on public.loan_requests
for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- I profili sono leggibili direttamente solo dal proprietario.
-- I campi sensibili non sono aggiornabili dal client.
grant select on public.profiles to authenticated;
revoke insert, update on public.profiles from authenticated;
grant update (display_name, city, bio, latitude, longitude, share_location) on public.profiles to authenticated;

grant select on public.categories to anon, authenticated;

grant select on public.books to anon, authenticated;
grant insert (id, owner_id, category_id, title, author, publication_year, description, status) on public.books to authenticated;
grant update (title, author, category_id, publication_year, description, cover_url, thumbnail_url, status) on public.books to authenticated;
grant delete on public.books to authenticated;

grant select on public.loan_requests to authenticated;
grant insert (book_id, book_title, owner_id, message) on public.loan_requests to authenticated;
grant update (status) on public.loan_requests to authenticated;

-- Nessun accesso diretto al registro delle visualizzazioni.
revoke all on public.book_views from anon, authenticated;

create or replace function public.search_books(
  p_query text default null,
  p_category_id uuid default null,
  p_lat double precision default null,
  p_lon double precision default null,
  p_radius_km numeric default null
)
returns table (
  book_id uuid,
  title text,
  author text,
  year integer,
  description text,
  category text,
  cover_url text,
  thumbnail_url text,
  owner_id uuid,
  owner_name text,
  city text,
  approx_latitude numeric,
  approx_longitude numeric,
  distance_km numeric,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select
    b.id,
    b.title,
    b.author,
    b.publication_year,
    b.description,
    c.name,
    b.cover_url,
    b.thumbnail_url,
    b.owner_id,
    p.display_name,
    case when p.share_location then p.city else null end,
    case when p.share_location and p.location is not null then round(extensions.st_y(p.location::extensions.geometry)::numeric, 2) else null end,
    case when p.share_location and p.location is not null then round(extensions.st_x(p.location::extensions.geometry)::numeric, 2) else null end,
    case
      when p_lat is not null and p_lon is not null and p.location is not null and p.share_location
      then round((extensions.st_distance(p.location, extensions.st_setsrid(extensions.st_makepoint(p_lon, p_lat), 4326)::extensions.geography) / 1000)::numeric, 1)
      else null
    end as distance_km,
    b.created_at
  from public.books b
  join public.profiles p on p.id = b.owner_id
  left join public.categories c on c.id = b.category_id
  where b.status = 'published'
    and (p_query is null or trim(p_query) = '' or b.title ilike '%' || p_query || '%' or b.author ilike '%' || p_query || '%' or (p.share_location and p.city ilike '%' || p_query || '%'))
    and (p_category_id is null or b.category_id = p_category_id)
    and (
      p_lat is null or p_lon is null or
      (p.share_location and p.location is not null and
       extensions.st_dwithin(p.location, extensions.st_setsrid(extensions.st_makepoint(p_lon, p_lat), 4326)::extensions.geography, (greatest(coalesce(p_radius_km, 25), 0) * 1000)::double precision))
    )
  order by distance_km nulls last, b.created_at desc;
$$;

grant execute on function public.search_books(text, uuid, double precision, double precision, numeric) to anon, authenticated;

create or replace function public.record_book_view(p_book_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
begin
  select owner_id into v_owner from public.books where id = p_book_id and status = 'published';
  if v_owner is null or v_owner = auth.uid() then return; end if;
  insert into public.book_views (book_id, viewer_id) values (p_book_id, auth.uid());
end;
$$;

revoke all on function public.record_book_view(uuid) from public, anon;
grant execute on function public.record_book_view(uuid) to authenticated;

create or replace function public.my_stats()
returns table (book_count bigint, total_views bigint, pending_requests bigint, approved_requests bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from public.books b where b.owner_id = auth.uid() and b.status <> 'draft'),
    (select count(*) from public.book_views v join public.books b on b.id = v.book_id where b.owner_id = auth.uid()),
    (select count(*) from public.loan_requests r where r.owner_id = auth.uid() and r.status = 'pending'),
    (select count(*) from public.loan_requests r where r.owner_id = auth.uid() and r.status = 'approved');
$$;

revoke all on function public.my_stats() from public, anon;
grant execute on function public.my_stats() to authenticated;

create or replace function public.my_book_stats()
returns table (book_id uuid, title text, views bigint, requests bigint)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.title,
    (select count(*) from public.book_views v where v.book_id = b.id),
    (select count(*) from public.loan_requests r where r.book_id = b.id)
  from public.books b
  where b.owner_id = auth.uid() and b.status <> 'draft'
  order by b.created_at desc;
$$;

revoke all on function public.my_book_stats() from public, anon;
grant execute on function public.my_book_stats() to authenticated;

create or replace function public.admin_summary()
returns table (users_count bigint, books_count bigint, requests_count bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_admin = true) then
    raise exception 'Accesso riservato agli amministratori';
  end if;
  return query
    select
      (select count(*) from public.profiles),
      (select count(*) from public.books where status = 'published'),
      (select count(*) from public.loan_requests);
end;
$$;

revoke all on function public.admin_summary() from public, anon;
grant execute on function public.admin_summary() to authenticated;

-- Bucket pubblico per la lettura delle copertine.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 8388608, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 8388608;

drop policy if exists "cover_images_public_read" on storage.objects;
create policy "cover_images_public_read" on storage.objects
for select to anon, authenticated using (bucket_id = 'covers');

drop policy if exists "cover_images_owner_insert" on storage.objects;
create policy "cover_images_owner_insert" on storage.objects
for insert to authenticated with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "cover_images_owner_update" on storage.objects;
create policy "cover_images_owner_update" on storage.objects
for update to authenticated using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "cover_images_owner_delete" on storage.objects;
create policy "cover_images_owner_delete" on storage.objects
for delete to authenticated using (bucket_id = 'covers' and (storage.foldername(name))[1] = auth.uid()::text);
