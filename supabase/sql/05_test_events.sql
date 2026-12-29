-- =====================================================================
-- Les Petits Pas – Script 05 : événements et message de test (US-03)
-- Projet lespetitspas (base de TEST) uniquement. JAMAIS sur lespetitspas-prod.
-- Prérequis : scripts 01 à 04 exécutés.
-- Peut être relancé : il efface puis recrée ses propres lignes (identifiants fixes).
-- Les heures sont calculées à partir de maintenant (jamais dans le futur) :
-- message il y a 3 h 15, repas il y a 3 h, sieste de -2 h 45 à -1 h 30,
-- médicament il y a 1 h, activité il y a 30 min, incident hier à 16:10 (Nouméa).
-- Lancé avant 03:15 à Nouméa, certaines lignes tombent la veille.
-- Données entièrement fictives.
-- =====================================================================

do $$
declare
  v_staff   uuid := (select id from auth.users where email ilike '%+staff@%');
  v_parent1 uuid := (select id from auth.users where email ilike '%+parent1@%');
  c_ana constant uuid := '00000000-0000-4000-8000-000000000001';
  -- Maintenant (à la minute près) et hier, à Nouméa
  v_now       timestamptz := date_trunc('minute', now());
  v_yesterday date := (now() at time zone 'Pacific/Noumea')::date - 1;
begin
  if v_staff is null or v_parent1 is null then
    raise exception 'Comptes de test manquants : exécuter d''abord le script 04';
  end if;

  -- Efface les lignes de ce script (et seulement elles)
  delete from public.events where id in (
    '00000000-0000-4000-9000-000000000001', '00000000-0000-4000-9000-000000000002',
    '00000000-0000-4000-9000-000000000003', '00000000-0000-4000-9000-000000000004',
    '00000000-0000-4000-9000-000000000005');
  delete from public.messages where id = '00000000-0000-4000-9100-000000000001';

  -- Événements d'Ana Maria aujourd'hui, notés par le staff
  insert into public.events (id, child_id, author_id, type, note, created_at, meal_moment, meal_quality)
  values ('00000000-0000-4000-9000-000000000001', c_ana, v_staff, 'repas', 'Tartines et fruits.',
          v_now - interval '3 hours', 'matin', 'tout');

  insert into public.events (id, child_id, author_id, type, note, created_at, nap_start, nap_end, nap_quality)
  values ('00000000-0000-4000-9000-000000000002', c_ana, v_staff, 'sieste', null,
          v_now - interval '90 minutes',
          v_now - interval '165 minutes',
          v_now - interval '90 minutes', 'calme');

  insert into public.events (id, child_id, author_id, type, note, created_at,
                             medication_name, medication_dose, medication_time, parental_consent_confirmed)
  values ('00000000-0000-4000-9000-000000000003', c_ana, v_staff, 'medicament', null,
          v_now - interval '55 minutes',
          'Sirop (test)', '2,5 ml', v_now - interval '1 hour', true);

  insert into public.events (id, child_id, author_id, type, note, created_at, activity_name)
  values ('00000000-0000-4000-9000-000000000004', c_ana, v_staff, 'activite', 'Très attentive aux comptines.',
          v_now - interval '30 minutes', 'Éveil musical');

  -- Un incident hier, pour tester le choix d'un autre jour
  insert into public.events (id, child_id, author_id, type, note, created_at, incident_type, incident_severity)
  values ('00000000-0000-4000-9000-000000000005', c_ana, v_staff, 'incident', 'Petite chute en motricité, sans blessure.',
          (v_yesterday + time '16:10') at time zone 'Pacific/Noumea', 'chute', 'leger');

  -- Un message « nouveau » de parent 1 pour Ana Maria
  insert into public.messages (id, child_id, author_id, content, status, created_at)
  values ('00000000-0000-4000-9100-000000000001', c_ana, v_parent1,
          'Bonjour, Ana Maria a peu dormi cette nuit. Merci !', 'nouveau',
          v_now - interval '195 minutes');
end;
$$;

-- Contrôle : événements d'Ana Maria, avec l'heure de Nouméa
select type,
       to_char(created_at at time zone 'Pacific/Noumea', 'DD/MM HH24:MI') as enregistre_a_noumea
from public.events
where child_id = '00000000-0000-4000-8000-000000000001'
order by created_at desc;
