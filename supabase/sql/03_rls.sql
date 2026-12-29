-- =====================================================================
-- Les Petits Pas – Script 03 : règles de sécurité RLS (Phase 4, TECH-03)
-- À exécuter dans Supabase > SQL Editor, projet lespetitspas
-- (puis plus tard sur lespetitspas-prod, par Stéphane uniquement).
-- Prérequis : 01_tables.sql et 02_auth_trigger.sql déjà exécutés.
-- Peut être relancé sans danger : chaque règle est supprimée puis recréée.
--
-- Principe : la RLS est déjà activée sur les 5 tables (script 01), donc
-- tout est fermé. Ce script ouvre seulement ce dont l'application a besoin,
-- et uniquement aux utilisateurs connectés (rôle Postgres « authenticated »).
-- Les visiteurs non connectés (« anon ») n'ont accès à rien.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Fonctions d'aide (lisent les tables sans repasser par la RLS)
-- ---------------------------------------------------------------------

-- L'utilisateur connecté est-il membre de l'équipe ? (rôle lu dans profiles)
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'staff'
  );
$$;

-- L'utilisateur connecté est-il parent de cet enfant ?
create or replace function public.is_parent_of(p_child_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_members
    where child_id = p_child_id and profile_id = (select auth.uid())
  );
$$;

-- Décision C8 : prénoms des membres de l'équipe, et rien d'autre
-- (id + prénom : l'id sert seulement à relier events.author_id au prénom)
create or replace function public.get_staff_first_names()
returns table (id uuid, first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.first_name
  from public.profiles p
  where p.role = 'staff' and (select auth.uid()) is not null;
$$;

revoke execute on function public.is_staff()                from public, anon;
revoke execute on function public.is_parent_of(uuid)        from public, anon;
revoke execute on function public.get_staff_first_names()   from public, anon;
grant  execute on function public.is_staff()                to authenticated;
grant  execute on function public.is_parent_of(uuid)        to authenticated;
grant  execute on function public.get_staff_first_names()   to authenticated;

-- ---------------------------------------------------------------------
-- 2. Droits de base : rien pour les visiteurs non connectés
-- ---------------------------------------------------------------------
revoke all on public.profiles, public.children, public.family_members,
              public.events, public.messages from anon;

-- ---------------------------------------------------------------------
-- 3. profiles
--    Lecture : chacun son propre profil ; le staff voit tous les profils
--    (prénoms des parents sur la fiche enfant et les messages).
--    Écriture : AUCUNE depuis l'application. Le profil est créé par le
--    trigger d'inscription (script 02) et le rôle ne change que par script.
-- ---------------------------------------------------------------------
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

-- Verrou supplémentaire : même si une règle d'écriture était ajoutée par
-- erreur, personne ne pourrait modifier un profil (donc son rôle) depuis l'API.
revoke insert, update, delete on public.profiles from authenticated;

-- ---------------------------------------------------------------------
-- 4. children
--    Lecture : le staff voit tous les enfants ; un parent seulement les siens.
--    Écriture : aucune (les enfants sont créés par script SQL).
-- ---------------------------------------------------------------------
drop policy if exists children_select on public.children;
create policy children_select on public.children
  for select to authenticated
  using ((select public.is_staff()) or public.is_parent_of(id));

-- ---------------------------------------------------------------------
-- 5. family_members (liens parent-enfant)
--    Lecture : le staff voit tous les liens ; un parent seulement les siens.
--    Écriture : aucune (liens créés par script SQL).
-- ---------------------------------------------------------------------
drop policy if exists family_members_select on public.family_members;
create policy family_members_select on public.family_members
  for select to authenticated
  using ((select public.is_staff()) or profile_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 6. events (journée de l'enfant)
--    Lecture : le staff voit tout ; un parent seulement ses enfants.
--    Ajout : staff uniquement, et l'auteur est forcément lui-même.
--    Modification / suppression : aucune.
-- ---------------------------------------------------------------------
drop policy if exists events_select on public.events;
create policy events_select on public.events
  for select to authenticated
  using ((select public.is_staff()) or public.is_parent_of(child_id));

drop policy if exists events_insert on public.events;
create policy events_insert on public.events
  for insert to authenticated
  with check ((select public.is_staff()) and author_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 7. messages
--    Lecture : le staff voit tout ; un parent seulement SES messages (I10).
--    Ajout : un parent, pour son propre enfant (C5), en son nom,
--            avec le statut de départ « nouveau ».
--    Modification : staff uniquement, et seulement la colonne status (I8).
--    Suppression : aucune.
-- ---------------------------------------------------------------------
drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages
  for select to authenticated
  using ((select public.is_staff()) or author_id = (select auth.uid()));

drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and public.is_parent_of(child_id)
    and status = 'nouveau'
  );

drop policy if exists messages_update_status on public.messages;
create policy messages_update_status on public.messages
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- Droits par colonne : seule la colonne status peut être modifiée (I8)
revoke update, delete on public.messages from authenticated;
grant  update (status) on public.messages to authenticated;

-- ---------------------------------------------------------------------
-- 8. Verrous supplémentaires (ajoutés le 29/12/2026, accord de Stéphane)
-- ---------------------------------------------------------------------
-- Personne ne peut vider une table d'un coup depuis l'API (TRUNCATE ignore la RLS)
revoke truncate on public.profiles, public.children, public.family_members,
                   public.events, public.messages from authenticated, anon;

-- rls_auto_enable() est installée par Supabase : elle active la RLS sur chaque
-- nouvelle table. Elle n'a pas à être appelée depuis l'API (alerte du contrôle
-- de sécurité de Supabase). Ne fait rien si la fonction n'existe pas.
do $$
begin
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- Contrôle final : la RLS est active et les règles existent
-- ---------------------------------------------------------------------
select c.relname as table_name,
       c.relrowsecurity as rls_active,
       (select count(*) from pg_policies p
        where p.schemaname = 'public' and p.tablename = c.relname) as nb_regles
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles', 'children', 'family_members', 'events', 'messages')
order by c.relname;
