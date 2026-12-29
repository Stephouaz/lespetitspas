-- =====================================================================
-- Les Petits Pas – Script 06 : messages de test (US-06)
-- Projet lespetitspas (base de TEST) uniquement. JAMAIS sur lespetitspas-prod.
-- Prérequis : scripts 01 à 04 exécutés.
-- Peut être relancé : il efface puis recrée ses propres lignes (identifiants fixes),
-- avec les dates du jour à Nouméa. Données entièrement fictives.
-- Le message de test du script 05 (Julie pour Ana Maria) n'est pas touché.
-- =====================================================================

do $$
declare
  v_parent1 uuid := (select id from auth.users where email ilike '%+parent1@%');
  v_parent2 uuid := (select id from auth.users where email ilike '%+parent2@%');
  c_sarah constant uuid := '00000000-0000-4000-8000-000000000002';
  c_ilyes constant uuid := '00000000-0000-4000-8000-000000000003';
  v_today     date := (now() at time zone 'Pacific/Noumea')::date;
  v_yesterday date := (now() at time zone 'Pacific/Noumea')::date - 1;
begin
  if v_parent1 is null or v_parent2 is null then
    raise exception 'Comptes de test manquants : exécuter d''abord le script 04';
  end if;

  -- Efface les lignes de ce script (et seulement elles)
  delete from public.messages where id in (
    '00000000-0000-4000-9100-000000000002',
    '00000000-0000-4000-9100-000000000003',
    '00000000-0000-4000-9100-000000000004');

  -- « nouveau » : parent 2 pour Ilyès, ce matin
  insert into public.messages (id, child_id, author_id, content, status, created_at)
  values ('00000000-0000-4000-9100-000000000002', c_ilyes, v_parent2,
          'Bonjour, Ilyès sera récupéré par sa grand-mère ce soir à 17 h. Merci !', 'nouveau',
          (v_today + time '09:20') at time zone 'Pacific/Noumea');

  -- « lu » : parent 1 pour Sarah, ce matin
  insert into public.messages (id, child_id, author_id, content, status, created_at)
  values ('00000000-0000-4000-9100-000000000003', c_sarah, v_parent1,
          'Sarah a une petite toux depuis hier soir, pas de fièvre.', 'lu',
          (v_today + time '08:05') at time zone 'Pacific/Noumea');

  -- « traité » : parent 2 pour Ilyès, hier
  insert into public.messages (id, child_id, author_id, content, status, created_at)
  values ('00000000-0000-4000-9100-000000000004', c_ilyes, v_parent2,
          'Merci pour les photos de la sortie au parc, il était ravi.', 'traite',
          (v_yesterday + time '17:42') at time zone 'Pacific/Noumea');
end;
$$;

-- Contrôle : tous les messages, du plus récent au plus ancien (heure de Nouméa)
select to_char(m.created_at at time zone 'Pacific/Noumea', 'DD/MM HH24:MI') as recu_a_noumea,
       p.first_name as parent, c.first_name as enfant, m.status
from public.messages m
join public.profiles p on p.id = m.author_id
join public.children c on c.id = m.child_id
order by m.created_at desc;
