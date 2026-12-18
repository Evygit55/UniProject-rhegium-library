-- Sostituisci l'indirizzo con quello dell'utente da promuovere.
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'admin@example.com');
