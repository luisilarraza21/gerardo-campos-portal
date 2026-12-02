-- ============================================================
-- Auto-vincular artist al usuario tras primer login.
-- Si el email del nuevo auth.users coincide con un artist.email
-- cuyo owner_user_id está NULL, lo vinculamos.
-- Magic link confirma propiedad del email → es seguro.
-- ============================================================

create or replace function public.handle_new_user_link_artist()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.artists
     set owner_user_id = new.id
   where lower(email) = lower(new.email)
     and owner_user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_link_artist on auth.users;
create trigger on_auth_user_created_link_artist
  after insert on auth.users
  for each row execute function public.handle_new_user_link_artist();
