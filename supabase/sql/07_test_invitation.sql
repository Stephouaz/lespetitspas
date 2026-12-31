-- =====================================================================
-- Les Petits Pas – Test de l'invitation d'un parent (US-13)
-- Projet lespetitspas (base de TEST) uniquement. Jamais en production.
-- Prérequis : compte +parent3 créé dans Authentication > Users,
--             webhook « invitation_parent » créé sur family_members (Insert).
-- Effet : donne le prénom fictif « Nadia » au compte +parent3, puis le rattache
-- à Sarah. Ce rattachement déclenche le webhook, qui envoie l'email d'invitation.
-- Pour refaire le test : exécuter d'abord la partie « Remise à zéro » en bas.
-- =====================================================================
do $$
declare
  v_parent3 uuid := (select id from auth.users where email ilike '%+parent3@%');
  c_sarah constant uuid := '00000000-0000-4000-8000-000000000002';
begin
  if v_parent3 is null then
    raise exception 'Compte +parent3 introuvable : créez-le d''abord dans Authentication > Users.';
  end if;

  update public.profiles set first_name = 'Nadia', last_name = 'Test' where id = v_parent3;

  insert into public.family_members (child_id, profile_id)
  values (c_sarah, v_parent3)
  on conflict (child_id, profile_id) do nothing;
end;
$$;

-- Vérification : Nadia doit être rattachée à Sarah
select c.first_name as enfant, p.first_name as parent, p.role
from public.family_members f
join public.children c on c.id = f.child_id
join public.profiles p on p.id = f.profile_id
where p.first_name = 'Nadia';

-- ---------------------------------------------------------------------
-- Remise à zéro (pour refaire le test) : décommenter et exécuter seule
-- ---------------------------------------------------------------------
-- delete from public.family_members
-- where profile_id = (select id from auth.users where email ilike '%+parent3@%');
