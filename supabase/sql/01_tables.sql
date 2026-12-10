-- =====================================================================
-- Les Petits Pas – Script 01 : création des 5 tables (Phase 4, Étape 2)
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor, projet lespetitspas
-- Modèle de données v2, validé par Stéphane le 22/11/2026
-- Contient : 5 tables, 6 index, 3 règles automatiques (triggers), RLS activée (sans règles : tout est fermé jusqu'à l'étape 4)
-- =====================================================================

-- 1. profiles : une ligne par utilisateur (staff ou parent)
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  first_name  text,
  last_name   text,
  role        text not null default 'parent'
              check (role in ('staff', 'parent')),
  created_at  timestamptz not null default now(),
  -- un membre du staff a toujours un prénom (affiché sur la timeline parent)
  constraint staff_has_first_name check (role <> 'staff' or (first_name is not null and btrim(first_name, E' \t\r\n\u000b\f\u00a0\u202f') <> ''))
);

-- 2. children : une ligne par enfant
create table public.children (
  id                     uuid primary key default gen_random_uuid(),
  first_name             text not null,
  last_name              text not null,
  section                text not null check (section in ('bebes', 'moyens', 'grands')),
  allergies              text,
  medication_authorized  boolean not null default false,
  photo_url              text,
  created_at             timestamptz not null default now()
);

-- 3. family_members : un lien parent <-> enfant par ligne
create table public.family_members (
  child_id    uuid not null references public.children (id) on delete cascade,
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (child_id, profile_id)
);

-- 4. events : un événement de journée par ligne (5 types dans une seule table)
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references public.children (id) on delete restrict,
  author_id   uuid not null references public.profiles (id) on delete restrict,
  type        text not null check (type in ('repas', 'sieste', 'activite', 'medicament', 'incident')),
  note        text,
  created_at  timestamptz not null default now(),

  -- Repas
  meal_moment   text check (meal_moment in ('matin', 'midi', 'gouter')),
  meal_quality  text check (meal_quality in ('tout', 'moitie', 'peu', 'rien')),
  -- Sieste
  nap_start     timestamptz,
  nap_end       timestamptz,
  nap_quality   text check (nap_quality in ('calme', 'agitee', 'reveil_precoce')),
  -- Activité
  activity_name text,
  -- Médicament
  medication_name             text,
  medication_dose             text,
  medication_time             timestamptz,
  parental_consent_confirmed  boolean,
  -- Incident
  incident_type      text check (incident_type in ('chute', 'morsure', 'fievre', 'autre')),
  incident_severity  text check (incident_severity in ('leger', 'modere', 'urgent')),

  -- Pour chaque type : ses champs obligatoires sont remplis, ceux des autres types restent vides
  constraint event_fields_match_type check (
    case type
      when 'repas' then
        meal_moment is not null and meal_quality is not null
        and nap_start is null and nap_end is null and nap_quality is null
        and activity_name is null
        and medication_name is null and medication_dose is null and medication_time is null and parental_consent_confirmed is null
        and incident_type is null and incident_severity is null
      when 'sieste' then
        nap_start is not null and nap_end is not null and nap_quality is not null and nap_end > nap_start
        and meal_moment is null and meal_quality is null
        and activity_name is null
        and medication_name is null and medication_dose is null and medication_time is null and parental_consent_confirmed is null
        and incident_type is null and incident_severity is null
      when 'activite' then
        activity_name is not null and btrim(activity_name, E' \t\r\n\u000b\f\u00a0\u202f') <> ''
        and meal_moment is null and meal_quality is null
        and nap_start is null and nap_end is null and nap_quality is null
        and medication_name is null and medication_dose is null and medication_time is null and parental_consent_confirmed is null
        and incident_type is null and incident_severity is null
      when 'medicament' then
        medication_name is not null and btrim(medication_name, E' \t\r\n\u000b\f\u00a0\u202f') <> ''
        and medication_dose is not null and btrim(medication_dose, E' \t\r\n\u000b\f\u00a0\u202f') <> ''
        and medication_time is not null
        and parental_consent_confirmed is true
        and meal_moment is null and meal_quality is null
        and nap_start is null and nap_end is null and nap_quality is null
        and activity_name is null
        and incident_type is null and incident_severity is null
      when 'incident' then
        incident_type is not null and incident_severity is not null
        and meal_moment is null and meal_quality is null
        and nap_start is null and nap_end is null and nap_quality is null
        and activity_name is null
        and medication_name is null and medication_dose is null and medication_time is null and parental_consent_confirmed is null
      else false
    end
  )
);

-- 5. messages : un message de parent par ligne
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references public.children (id) on delete restrict,
  author_id   uuid not null references public.profiles (id) on delete restrict,
  content     text not null check (char_length(btrim(content, E' \t\r\n\u000b\f\u00a0\u202f')) between 1 and 500),
  status      text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traite')),
  created_at  timestamptz not null default now()
);

-- Index pour la rapidité des écrans
create index events_child_created_idx    on public.events (child_id, created_at desc);
create index messages_created_idx        on public.messages (created_at desc);
create index messages_child_idx          on public.messages (child_id);
create index family_members_profile_idx  on public.family_members (profile_id);
create index events_author_idx           on public.events (author_id);
create index messages_author_idx         on public.messages (author_id);

-- =====================================================================
-- Règles automatiques (triggers) du modèle validé
-- =====================================================================

-- R1. Un lien family_members ne peut relier qu'un compte « parent »
create or replace function public.check_family_member_is_parent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profiles p
    where p.id = new.profile_id and p.role = 'parent'
    for share  -- bloque un changement de rôle simultané
  ) then
    raise exception 'Seul un compte parent peut être relié à un enfant';
  end if;
  return new;
end;
$$;

create trigger family_members_parent_only
  before insert or update on public.family_members
  for each row execute function public.check_family_member_is_parent();

-- R2. Pas d'événement « medicament » si l'enfant n'a pas l'autorisation médicaments
create or replace function public.check_medication_authorized()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.type = 'medicament' and not exists (
    select 1 from public.children c
    where c.id = new.child_id and c.medication_authorized = true
  ) then
    raise exception 'Médicament refusé : cet enfant n''a pas d''autorisation médicaments';
  end if;
  return new;
end;
$$;

create trigger events_medication_authorized
  before insert or update of type, child_id on public.events
  for each row execute function public.check_medication_authorized();

-- R3. Un compte relié à un enfant ne peut pas quitter le rôle « parent »
--     (sinon un membre du staff resterait relié à un enfant, contournant R1)
create or replace function public.check_role_change_allowed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role <> 'parent' and exists (
    select 1 from public.family_members fm
    where fm.profile_id = new.id
  ) then
    raise exception 'Ce compte est relié à un enfant : il doit rester parent';
  end if;
  return new;
end;
$$;

create trigger profiles_role_change_allowed
  before update of role on public.profiles
  for each row execute function public.check_role_change_allowed();

-- Les 3 fonctions ci-dessus ne servent qu'aux triggers : personne ne peut les appeler directement
revoke execute on function public.check_family_member_is_parent() from public, anon, authenticated;
revoke execute on function public.check_medication_authorized() from public, anon, authenticated;
revoke execute on function public.check_role_change_allowed() from public, anon, authenticated;

-- =====================================================================
-- RLS activée sur les 5 tables : sans règle, l'accès par l'API est fermé.
-- Les règles (policies) seront ajoutées à l'étape 4.
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.children       enable row level security;
alter table public.family_members enable row level security;
alter table public.events         enable row level security;
alter table public.messages       enable row level security;

-- Pour tout effacer et recommencer : voir le fichier séparé 00_remise_a_zero.sql
