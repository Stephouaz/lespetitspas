-- =====================================================================
-- Les Petits Pas – Script 02 : profil créé automatiquement (Phase 4, Étape 3)
-- À exécuter dans Supabase > SQL Editor, projet lespetitspas (peut être relancé sans danger)
-- Prérequis : script 01_tables.sql déjà exécuté (table public.profiles)
-- =====================================================================
-- Quand un compte est créé dans Supabase Auth (auth.users),
-- alors une ligne est créée dans public.profiles avec le même id.
-- Le rôle vaut toujours 'parent' (valeur par défaut de la colonne) :
-- le trigger ne lit JAMAIS les données envoyées à l'inscription.
-- Prénom et nom restent vides : ils seront remplis par script (étape 5).
-- =====================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cette fonction ne sert qu'au trigger : personne ne peut l'appeler directement
revoke execute on function public.handle_new_user() from public, anon, authenticated, service_role;

-- Rattrapage : crée le profil des comptes qui existaient avant ce trigger (rôle parent)
-- Ne fait rien si tous les comptes ont déjà un profil.
insert into public.profiles (id)
select u.id from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

-- Contrôle final : nombre de comptes sans profil (le résultat doit être 0)
select count(*) as comptes_sans_profil
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
