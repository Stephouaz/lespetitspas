-- =====================================================================
-- Les Petits Pas – Tests des règles RLS (TECH-03)
-- Projet lespetitspas (base de TEST) uniquement. Prérequis : scripts 01 à 04.
-- Se fait passer tour à tour pour parent 1, parent 2, le staff et un visiteur,
-- puis ANNULE TOUT : rien n'est enregistré dans la base (seul un tableau
-- temporaire de résultats existe, le temps de la session).
-- Résultat : chaque ligne doit afficher OK.
-- =====================================================================
drop table if exists pg_temp.rls_results;
create temp table rls_results (n int, test text, attendu text, obtenu text);

do $$
declare
  v_staff   uuid := (select id from auth.users where email ilike '%+staff@%');
  v_parent1 uuid := (select id from auth.users where email ilike '%+parent1@%');
  v_parent2 uuid := (select id from auth.users where email ilike '%+parent2@%');
  c_ana   constant uuid := '00000000-0000-4000-8000-000000000001';
  c_sarah constant uuid := '00000000-0000-4000-8000-000000000002';
  c_ilyes constant uuid := '00000000-0000-4000-8000-000000000003';
  v_msg uuid;
  r text;
  n int;

  -- résultats gardés en mémoire (ils survivent à l'annulation finale)
  t text[] := '{}';  -- test
  a text[] := '{}';  -- attendu
  o text[] := '{}';  -- obtenu
begin
  begin  -- début du bloc annulé à la fin
  ---------------- Parent 1 ----------------
  perform set_config('request.jwt.claims', json_build_object('sub', v_parent1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  select string_agg(first_name, ', ' order by first_name) into r from public.children;
  t := array_append(t, 'Parent 1 : enfants visibles'); a := array_append(a, 'Ana Maria, Sarah'); o := array_append(o, coalesce(r, '(aucun)'));

  select count(*) into n from public.events where child_id = c_ilyes;
  t := array_append(t, 'Parent 1 : événements d''Ilyès visibles'); a := array_append(a, '0'); o := array_append(o, n::text);

  begin
    insert into public.messages (child_id, author_id, content) values (c_ilyes, v_parent1, 'Test : message pour Ilyès');
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Parent 1 : message pour Ilyès'); a := array_append(a, 'refusé'); o := array_append(o, r);

  begin
    insert into public.messages (child_id, author_id, content) values (c_ana, v_parent1, 'Test : message pour Ana Maria')
      returning id into v_msg;
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Parent 1 : message pour Ana Maria'); a := array_append(a, 'accepté'); o := array_append(o, r);

  begin
    insert into public.messages (child_id, author_id, content, status) values (c_sarah, v_parent1, 'Test : statut forcé', 'traite');
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Parent 1 : message avec statut « traite » imposé'); a := array_append(a, 'refusé'); o := array_append(o, r);

  begin
    insert into public.events (child_id, author_id, type, activity_name) values (c_ana, v_parent1, 'activite', 'Test');
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Parent 1 : ajout d''un événement'); a := array_append(a, 'refusé'); o := array_append(o, r);

  begin
    update public.profiles set role = 'staff' where id = v_parent1;
    get diagnostics n = row_count;
    r := n || ' ligne(s) modifiée(s)';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Parent 1 : se donner le rôle staff'); a := array_append(a, 'refusé'); o := array_append(o, r);

  select count(*) into n from public.profiles;
  t := array_append(t, 'Parent 1 : profils visibles (le sien seulement)'); a := array_append(a, '1'); o := array_append(o, n::text);

  select string_agg(first_name, ', ') into r from public.get_staff_first_names();
  t := array_append(t, 'Parent 1 : prénoms de l''équipe'); a := array_append(a, 'Mélanie'); o := array_append(o, coalesce(r, '(aucun)'));

  ---------------- Parent 2 ----------------
  perform set_config('request.jwt.claims', json_build_object('sub', v_parent2, 'role', 'authenticated')::text, true);

  select string_agg(first_name, ', ' order by first_name) into r from public.children;
  t := array_append(t, 'Parent 2 : enfants visibles'); a := array_append(a, 'Ilyès'); o := array_append(o, coalesce(r, '(aucun)'));

  select count(*) into n from public.messages where author_id <> v_parent2;
  t := array_append(t, 'Parent 2 : messages d''autres parents visibles'); a := array_append(a, '0'); o := array_append(o, n::text);

  ---------------- Staff ----------------
  perform set_config('request.jwt.claims', json_build_object('sub', v_staff, 'role', 'authenticated')::text, true);

  select string_agg(first_name, ', ' order by first_name) into r from public.children;
  t := array_append(t, 'Staff : enfants visibles'); a := array_append(a, 'Ana Maria, Ilyès, Sarah'); o := array_append(o, coalesce(r, '(aucun)'));

  select count(*) into n from public.messages where id = v_msg;
  t := array_append(t, 'Staff : voit le message de parent 1'); a := array_append(a, '1'); o := array_append(o, n::text);

  begin
    update public.messages set status = 'lu' where id = v_msg;
    get diagnostics n = row_count;
    r := case when n = 1 then 'accepté' else 'refusé' end;
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Staff : passer le message à « lu »'); a := array_append(a, 'accepté'); o := array_append(o, r);

  begin
    update public.messages set content = 'Texte modifié' where id = v_msg;
    get diagnostics n = row_count;
    r := case when n = 1 then 'accepté' else 'refusé' end;
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Staff : modifier le texte du message'); a := array_append(a, 'refusé'); o := array_append(o, r);

  begin
    insert into public.events (child_id, author_id, type, activity_name) values (c_ilyes, v_staff, 'activite', 'Test peinture');
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Staff : ajout d''un événement en son nom'); a := array_append(a, 'accepté'); o := array_append(o, r);

  begin
    insert into public.events (child_id, author_id, type, activity_name) values (c_ilyes, v_parent2, 'activite', 'Test');
    r := 'accepté';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Staff : événement au nom de quelqu''un d''autre'); a := array_append(a, 'refusé'); o := array_append(o, r);

  begin
    update public.profiles set role = 'parent' where id = v_staff;
    get diagnostics n = row_count;
    r := n || ' ligne(s) modifiée(s)';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Staff : changer un rôle'); a := array_append(a, 'refusé'); o := array_append(o, r);

  ---------------- Visiteur non connecté ----------------
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'anon', true);

  begin
    select count(*) into n from public.children;
    r := n || ' enfant(s)';
  exception when others then r := 'refusé';
  end;
  t := array_append(t, 'Visiteur non connecté : lire les enfants'); a := array_append(a, 'refusé'); o := array_append(o, r);

    -- Annulation de tout ce qui a été écrit pendant les tests
    raise exception 'annulation_des_tests';
  exception when others then
    if sqlerrm <> 'annulation_des_tests' then raise; end if;
  end;

  ---------------- Retour en administrateur ----------------
  execute 'reset role';
  for i in 1 .. coalesce(array_length(t, 1), 0) loop
    insert into rls_results values (i, t[i], a[i], o[i]);
  end loop;
end;
$$;

select n, test, attendu, obtenu,
       case when attendu = obtenu then 'OK' else 'ÉCHEC' end as verdict
from rls_results order by n;
