-- =====================================================================
-- Les Petits Pas – Remise à zéro (À UTILISER SEULEMENT EN CAS DE BESOIN)
-- Efface le trigger d'inscription (script 02), les 5 tables, leurs données
-- et les 3 règles du script 01.
-- Projet lespetitspas uniquement. JAMAIS sur lespetitspas-prod.
-- Les comptes (Authentication > Users) ne sont PAS effacés.
-- Ensuite : nouvelle requête, coller 01_tables.sql, Run ; puis 02_auth_trigger.sql, Run
-- (il recrée le profil « parent » des comptes existants) ; puis refaire l'étape 5
-- (passage du compte staff en rôle staff, enfants, liens parent-enfant).
-- =====================================================================
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.messages;
drop table if exists public.events;
drop table if exists public.family_members;
drop table if exists public.children;
drop table if exists public.profiles;
drop function if exists public.check_family_member_is_parent();
drop function if exists public.check_medication_authorized();
drop function if exists public.check_role_change_allowed();
