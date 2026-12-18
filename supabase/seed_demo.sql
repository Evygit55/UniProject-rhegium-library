-- Esempi di popolamento dei libri.
-- 1) Crea un utente di test da Authentication > Users > Add user.
-- 2) Copia il suo UUID e sostituisci il valore di seguito.
-- 3) Esegui lo script nel SQL Editor.

do $$
declare
  demo_user_id uuid := 'db9ec958-f080-4f17-906e-eebc913fabf5';
begin
  if not exists (select 1 from public.profiles where id = demo_user_id) then
    raise exception 'Utente demo non trovato. Crea prima l’utente in Authentication > Users.';
  end if;

  update public.profiles
  set city = 'Reggio calabria', latitude = 38.11, longitude = 15.64, share_location = true
  where id = demo_user_id;

  insert into public.books (owner_id, category_id, title, author, publication_year, description, cover_url, thumbnail_url, status)
  values
  (demo_user_id, (select id from public.categories where name = 'Romanzi'), 'Il nome della rosa', 'Umberto Eco', 1980, 'Un giallo storico ambientato in un monastero medievale. Copia in buone condizioni.', 'https://covers.openlibrary.org/b/isbn/9788845292613-L.jpg', 'https://covers.openlibrary.org/b/isbn/9788845292613-M.jpg', 'published'),
  (demo_user_id, (select id from public.categories where name = 'Scienza'), 'Breve storia del tempo', 'Stephen Hawking', 1988, 'Una introduzione divulgativa ai grandi temi della cosmologia moderna.', 'https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg', 'https://covers.openlibrary.org/b/isbn/9780553380163-M.jpg', 'published'),
  (demo_user_id, (select id from public.categories where name = 'Storia'), 'La storia', 'Elsa Morante', 1974, 'Romanzo del Novecento italiano.', 'https://covers.openlibrary.org/b/isbn/9788807880676-L.jpg', 'https://covers.openlibrary.org/b/isbn/9788807880676-M.jpg', 'published'),
  (demo_user_id, (select id from public.categories where name = 'Bambini e ragazzi'), 'Il piccolo principe', 'Antoine de Saint-Exupéry', 1943, 'Edizione illustrata, adatta anche a lettori giovani.', 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg', 'https://covers.openlibrary.org/b/isbn/9780156012195-M.jpg', 'published');
end $$;
