-- =====================================================================
-- Les Petits Pas – Script 04 : données de test (Phase 4, TECH-04)
-- Projet lespetitspas (base de TEST) uniquement. JAMAIS sur lespetitspas-prod.
-- Prérequis : scripts 01_tables.sql et 02_auth_trigger.sql déjà exécutés,
-- et les 3 comptes de test créés dans Authentication > Users
-- (alias +staff, +parent1, +parent2 ; adresses exactes uniquement dans JOURNAL.md).
-- Peut être relancé sans danger : il remet simplement les mêmes valeurs.
-- Données entièrement fictives.
-- =====================================================================

do $$
declare
  v_staff   uuid := (select id from auth.users where email ilike '%+staff@%');
  v_parent1 uuid := (select id from auth.users where email ilike '%+parent1@%');
  v_parent2 uuid := (select id from auth.users where email ilike '%+parent2@%');
begin
  -- 0. Les 3 comptes doivent exister, une seule fois chacun
  if v_staff is null or v_parent1 is null or v_parent2 is null then
    raise exception 'Il manque un compte de test (+staff, +parent1 ou +parent2) dans Authentication > Users';
  end if;
  if (select count(*) from auth.users where email ilike '%+staff@%') > 1
     or (select count(*) from auth.users where email ilike '%+parent1@%') > 1
     or (select count(*) from auth.users where email ilike '%+parent2@%') > 1 then
    raise exception 'Un alias de test correspond à plusieurs comptes : corriger avant de relancer';
  end if;

  -- 1. Profils : prénoms fictifs ; le compte +staff passe en rôle staff
  --    (prénom et rôle dans la même instruction : un staff doit avoir un prénom)
  update public.profiles set first_name = 'Mélanie', last_name = 'Test', role = 'staff'  where id = v_staff;
  update public.profiles set first_name = 'Julie',   last_name = 'Test'                  where id = v_parent1;
  update public.profiles set first_name = 'Karim',   last_name = 'Test'                  where id = v_parent2;

  -- 2. Enfants (identifiants fixes pour pouvoir relancer le script et écrire les tests)
  insert into public.children (id, first_name, last_name, section, allergies, medication_authorized) values
    ('00000000-0000-4000-8000-000000000001', 'Ana Maria', 'Test', 'moyens', null,             true),
    ('00000000-0000-4000-8000-000000000002', 'Sarah',     'Test', 'bebes',  'Lait de vache',  false),
    ('00000000-0000-4000-8000-000000000003', 'Ilyès',     'Test', 'grands', null,             true)
  on conflict (id) do update set
    first_name            = excluded.first_name,
    last_name             = excluded.last_name,
    section               = excluded.section,
    allergies             = excluded.allergies,
    medication_authorized = excluded.medication_authorized;

  -- 3. Liens parent-enfant : parent 1 -> Ana Maria et Sarah ; parent 2 -> Ilyès
  insert into public.family_members (child_id, profile_id) values
    ('00000000-0000-4000-8000-000000000001', v_parent1),
    ('00000000-0000-4000-8000-000000000002', v_parent1),
    ('00000000-0000-4000-8000-000000000003', v_parent2)
  on conflict do nothing;
end;
$$;

-- Contrôle final (sans afficher aucune adresse email)
select c.first_name as enfant, c.section, c.medication_authorized as autorisation_medicament,
       string_agg(p.first_name, ', ' order by p.first_name) as parents
from public.children c
left join public.family_members fm on fm.child_id = c.id
left join public.profiles p on p.id = fm.profile_id
group by c.id, c.first_name, c.section, c.medication_authorized
order by c.first_name;

select first_name as prenom, role from public.profiles order by role desc, first_name;
