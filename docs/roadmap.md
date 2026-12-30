# Road map – Les Petits Pas

Mise à jour : 30/12/2026 · Source : `backlog.md` (branche `staging`) · Base de test : `lespetitspas`

**Comment on l'utilise** : on avance une étape à la fois. À chaque étape, Claude présente ce qu'il va faire, tu valides, il travaille, puis il te montre la preuve (capture, résultat de test ou lien Vercel). On pousse sur `staging` seulement après ton accord. `main` (la production) ne bouge que par une Pull Request que tu fusionnes toi-même.

Légende : 👤 = toi (Stéphane) · 🤖 = Claude · ✅ = point de contrôle (on s'arrête et tu valides)

---

## Où on en est

| Étape | Lignes du backlog | Statut |
|---|---|---|
| ✅ 0 – Préparatifs | Variables, 3 comptes de test | Terminé |
| ✅ 1 – Base de données (Phase 4) | TECH-01 à TECH-04 | Terminé (19 tests de sécurité OK) |
| ✅ 2 – Branchement et charte | TECH-06 | Terminé |
| ✅ 3 – Connexion | US-01 | Terminé |
| ✅ 4 – Vue équipe (Phase 5) | US-02 à US-07 | Terminé |
| ✅ 5 – Vue parent (Phase 6) | US-08 à US-12, US-17 | Terminé (test croisé parent 1 / parent 2 : 13 vérifications OK) |
| ⏸️ Option | US-16 (indicateur sur les cartes de l'équipe) | À faire, gardée pour plus tard |
| 🔄 6 – Emails et bonus (Phase 7) | TECH-07, US-13 à US-15, TECH-08 | En cours (TECH-07 terminé : envoi de test reçu le 30/12) |
| ⬜ 7 – Base de production | TECH-05 | À faire |
| ⬜ 8 – Tests, recette, mise en production (Phase 8) | TECH-09 à TECH-14 | À faire |

---|---|
| ✅ Tables, index, règles automatiques | Script 01, exécuté par toi le 22/11 |
| ✅ Trigger d'inscription (profil `parent` automatique) | Script 02, exécuté par toi le 09/12 |
| ✅ Scripts 00, 01 et 02 rangés dans `supabase/sql/` | Commit `07140c3`, TECH-01 et TECH-02 passés à `En cours` |
| ✅ Page d'accueil provisoire avec illustration | Commit `2c255c8` |

---

## Étape 0 – Préparatifs (👤 surtout toi)

Sans ces réglages, le site ne peut pas se connecter à la base.

1. 👤 Ajouter les 2 variables de la base de test **dans les réglages de l'environnement** « P7 Les Petits Pas » : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase → Project Settings → API). Puis **démarrer une nouvelle session sur cet environnement** : une session déjà ouverte sur un autre environnement (par exemple « Default ») ne voit pas ces variables et ne peut pas changer d'environnement en cours de route.
2. 👤 Ajouter les **mêmes variables dans Vercel**, environnement **Preview** uniquement (ou autoriser Claude à le faire, en Preview seulement).
3. 👤 Créer les **3 comptes de test** dans Supabase → Authentication → Users → « Create new user », avec tes alias Resend `+staff`, `+parent1` et `+parent2`. Les adresses et les mots de passe sont notés uniquement dans ton `JOURNAL.md`, jamais dans le chat.
4. 👤 Donner 2 accords à Claude : exécuter les scripts SQL **sur la base de test uniquement**, et installer les paquets Supabase et ShadCN.

✅ Contrôle : Claude vérifie que les variables existent, sans jamais afficher leur valeur, et que les 3 comptes ont bien leur profil.

---

## Étape 1 – Finir la base de données (Phase 4)

| Ligne | Qui | Ce qui est fait | Preuve |
|---|---|---|---|
| TECH-03 | 🤖 | Règles de sécurité RLS, table par table (script `03_rls.sql`). Le staff ne change que le statut d'un message ; un parent ne voit que ses enfants ; le rôle n'est jamais modifiable depuis l'application | Tests SQL : parent 1 ne voit pas Ilyès, ne peut pas écrire pour lui |
| TECH-04 | 🤖 + 👤 | Compte staff passé en rôle `staff`, 3 enfants (Ana Maria, Sarah, Ilyès), liens parent-enfant (script `04_test_data.sql`) | Liste des enfants et des liens dans la base |
| TECH-02 | 🤖 | Vérifier « un premier utilisateur a sa ligne dans `profiles` » et le rôle non modifiable | → `Terminé` |
| TECH-01 | 🤖 | Diagramme Mermaid dans `docs/datamodel.md` | → `Terminé` |

✅ Contrôle : tu relis les scripts et les résultats avant qu'ils partent sur `staging`.

---

## Étape 2 – Brancher l'application et poser la charte (TECH-06)

- 🤖 Lire le prototype Figma Make, écran par écran.
- 🤖 Installer `@supabase/supabase-js`, `@supabase/ssr` et les composants ShadCN utiles.
- 🤖 Créer les clients Supabase (navigateur et serveur) et `proxy.ts` (session).
- 🤖 Charte « Nuage » dans `globals.css` : couleurs, polices Plus Jakarta Sans et DM Sans, bouton marine (variante proposée avant de toucher `components/ui/button.tsx`).
- 🤖 Corriger au passage le titre de l'onglet (« Create Next App »).

✅ Contrôle : capture de la charte, lien Vercel.

---

## Étape 3 – Connexion (US-01)

- Page `/login` : email, mot de passe, bouton « Se connecter », message « Email ou mot de passe incorrect ».
- Redirection : staff → `/staff`, parent → `/parent`. La page `/` redirige vers `/login` (elle remplace la page d'accueil provisoire).

✅ Contrôle : tu te connectes toi-même sur le lien Vercel avec les 3 comptes.

---

## Étape 4 – Vue équipe (Phase 5)

| Ligne | Écran |
|---|---|
| US-02 | `/staff` : grille des enfants, recherche par nom, filtre par section |
| US-03 | `/staff/children/[id]` : fiche enfant, parents, messages non lus |
| US-04 | Formulaire d'événement : Repas, Sieste, Activité, Médicament, Incident |
| US-05 | Blocage médicament, à l'écran **et** côté serveur (403, rien n'est écrit) |
| US-06 | `/staff/messages` : nouveau → lu (à l'ouverture) → traité (bouton) |
| US-07 | Menu latéral sur ordinateur, barre en bas sur téléphone, lisible en 375 px |

✅ Contrôle : un écran à la fois, avec une capture comparée au prototype Figma.

---

## Étape 5 – Vue parent (Phase 6)

| Ligne | Écran |
|---|---|
| US-08 | `/parent` : mes enfants seulement |
| US-09 | `/parent/children/[id]` : timeline du jour (heure de Nouméa) |
| US-10 | `/parent/messages/new` : message de 500 caractères maximum, avec compteur et historique |
| US-11 | Isolation : parent 1 ne voit jamais Ilyès, même en changeant l'adresse |
| US-12 | États vides chaleureux, erreur avec bouton « Réessayer », jamais d'écran blanc |
| US-16, US-17 | Options : indicateur du jour sur les cartes, heure de dernière mise à jour |

✅ Contrôle : test croisé parent 1 / parent 2 sur le lien Vercel.

---

## Étape 6 – Emails et bonus (Phase 7)

1. 👤 TECH-07 : créer la clé Resend et l'ajouter dans Vercel (Claude ne voit jamais la clé).
2. 🤖 US-13 : email d'invitation automatique au rattachement d'un parent.
3. 🤖 US-14 : email au staff à chaque nouveau message, sans le texte du message.
4. 👤 + 🤖 US-15 : tu choisis le bonus (livre du soir, météo, sortie hebdo, présences en CSV, récapitulatif hebdo).
5. 🤖 TECH-08 : contrôle qu'aucune clé n'est dans le dépôt.

---

## Étape 7 – Base de production (TECH-05)

- 👤 Créer le projet Supabase `lespetitspas-prod` (région Sydney).
- 👤 Y exécuter les scripts de **structure seulement** (01, 02, 03), jamais les données de test.
- 👤 Mettre les variables de production dans Vercel (Production → `lespetitspas-prod`).
- 👤 Ajouter aussi les 2 valeurs Production restées en attente depuis TECH-07 (30/12/2026) : `SUPABASE_SERVICE_ROLE_KEY` (clé `sb_secret_` de `lespetitspas-prod`) et `NEXT_PUBLIC_APP_URL` (adresse de production), puis redéployer la production.

Claude n'exécute **rien** sur la production.

---

## Étape 8 – Tests, recette et mise en production (Phase 8)

| Ligne | Qui | Contenu |
|---|---|---|
| TECH-11 | 🤖 | 6 tests automatiques Playwright, rejoués à chaque push |
| TECH-09 | 🤖 | Cahier de recette (`docs/recette/cahierrecette.md`) |
| TECH-10 | 🤖 | Tableau de bugs (`docs/recette/bugs.md`) |
| TECH-12 | 🤖 + 👤 | PV de recette préparé par Claude ; **la décision Go / NoGo est la tienne** |
| TECH-13 | 👤 | Pull Request `staging` → `main` relue, puis fusionnée par toi |
| TECH-14 | 👤 + 🤖 | Captures pour la soutenance et livrable |

---

## Limites connues

À reprendre dans le PV de recette (TECH-12), rubrique « Réserves ».

| Limite | Pourquoi | Ce qui la compense |
|---|---|---|
| Pas de blocage des mots de passe déjà piratés | Cette option de Supabase (vérification auprès de la liste publique « Have I Been Pwned ») n'existe que dans l'offre payante Pro | Les comptes parents sont créés par la crèche (script SQL, puis invitation à l'étape 6) ; à vérifier en recette : longueur minimale des mots de passe dans les réglages Supabase |

Point réglé le 29/12/2026 : le script 03 (section 8) retire aussi le droit de vider une table d'un coup (TRUNCATE) et le droit d'appeler la fonction automatique de Supabase `rls_auto_enable()`. À l'étape 7, le script 03 complet est donc exécuté sur la production, section 8 comprise.

---

## Prochaine action

**Étape 6** : 🤖 Claude présente le plan d'US-13 (email d'invitation) et d'US-14 (notification à l'équipe). TECH-07 est terminé : clé Resend dans Vercel (Production + Preview), variables Preview en place, envoi de test reçu.
