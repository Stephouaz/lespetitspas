# Modèle de données – Les Petits Pas

Base Supabase (PostgreSQL). Modèle v2, validé par Stéphane le 22/11/2026.
Source de vérité : `supabase/sql/01_tables.sql` (tables, règles automatiques) et `supabase/sql/02_auth_trigger.sql` (profil créé à l'inscription).

## Diagramme

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "a un profil"
    PROFILES ||--o{ FAMILY_MEMBERS : "parent de"
    CHILDREN ||--o{ FAMILY_MEMBERS : "enfant de"
    CHILDREN ||--o{ EVENTS : "concerne"
    PROFILES ||--o{ EVENTS : "auteur"
    CHILDREN ||--o{ MESSAGES : "concerne"
    PROFILES ||--o{ MESSAGES : "auteur"

    AUTH_USERS {
        uuid id PK "compte Supabase Auth (email, mot de passe)"
    }

    PROFILES {
        uuid id PK, FK "= auth.users.id"
        text first_name "obligatoire pour le staff"
        text last_name
        text role "staff ou parent, défaut parent"
        timestamptz created_at
    }

    CHILDREN {
        uuid id PK
        text first_name
        text last_name
        text section "bebes, moyens ou grands"
        text allergies "optionnel"
        boolean medication_authorized "défaut false"
        text photo_url "optionnel"
        timestamptz created_at
    }

    FAMILY_MEMBERS {
        uuid child_id PK, FK "-> children.id"
        uuid profile_id PK, FK "-> profiles.id (rôle parent)"
        timestamptz created_at
    }

    EVENTS {
        uuid id PK
        uuid child_id FK "-> children.id"
        uuid author_id FK "-> profiles.id"
        text type "repas, sieste, activite, medicament, incident"
        text note "optionnel"
        timestamptz created_at
        text meal_moment "repas"
        text meal_quality "repas"
        timestamptz nap_start "sieste"
        timestamptz nap_end "sieste"
        text nap_quality "sieste"
        text activity_name "activite"
        text medication_name "medicament"
        text medication_dose "medicament"
        timestamptz medication_time "medicament"
        boolean parental_consent_confirmed "medicament"
        text incident_type "incident"
        text incident_severity "incident"
    }

    MESSAGES {
        uuid id PK
        uuid child_id FK "-> children.id"
        uuid author_id FK "-> profiles.id"
        text content "1 à 500 caractères"
        text status "nouveau, lu ou traite"
        timestamptz created_at
    }
```

## Les 5 tables en bref

| Table | Rôle | Clé primaire |
|---|---|---|
| `profiles` | Une ligne par utilisateur, créée automatiquement à l'inscription (rôle `parent`) | `id` (= `auth.users.id`) |
| `children` | Une ligne par enfant | `id` |
| `family_members` | Un lien parent ↔ enfant par ligne (un enfant peut avoir plusieurs parents, un parent plusieurs enfants) | `child_id` + `profile_id` |
| `events` | Un événement de la journée par ligne ; les 5 types partagent la même table | `id` |
| `messages` | Un message d'un parent à l'équipe par ligne | `id` |

## Valeurs stockées en base

Ces valeurs sont à utiliser à l'identique dans le code (formulaires, filtres, Server Actions). L'écran affiche le libellé.

| Colonne | Valeurs en base | Libellés à l'écran |
|---|---|---|
| `profiles.role` | `staff`, `parent` | Équipe, Parent |
| `children.section` | `bebes`, `moyens`, `grands` | Bébés, Moyens, Grands |
| `events.type` | `repas`, `sieste`, `activite`, `medicament`, `incident` | Repas, Sieste, Activité, Médicament, Incident |
| `events.meal_moment` | `matin`, `midi`, `gouter` | selon le prototype |
| `events.meal_quality` | `tout`, `moitie`, `peu`, `rien` | selon le prototype |
| `events.nap_quality` | `calme`, `agitee`, `reveil_precoce` | selon le prototype |
| `events.incident_type` | `chute`, `morsure`, `fievre`, `autre` | selon le prototype |
| `events.incident_severity` | `leger`, `modere`, `urgent` | selon le prototype |
| `messages.status` | `nouveau`, `lu`, `traite` | nouveau, lu, traité |

## Champs obligatoires par type d'événement

Une seule règle (`event_fields_match_type`) vérifie que, pour chaque type, ses champs sont remplis et que ceux des autres types restent vides.

| Type | Champs obligatoires |
|---|---|
| `repas` | `meal_moment`, `meal_quality` |
| `sieste` | `nap_start`, `nap_end` (après `nap_start`), `nap_quality` |
| `activite` | `activity_name` (non vide) |
| `medicament` | `medication_name`, `medication_dose`, `medication_time`, `parental_consent_confirmed` = vrai |
| `incident` | `incident_type`, `incident_severity` |

`note` est facultative pour tous les types.

## Règles automatiques (triggers)

| Règle | Ce qu'elle garantit |
|---|---|
| `on_auth_user_created` | Chaque nouveau compte reçoit sa ligne `profiles`, toujours avec le rôle `parent` (le rôle envoyé à l'inscription n'est jamais lu) |
| R1 `family_members_parent_only` | Seul un compte `parent` peut être relié à un enfant |
| R2 `events_medication_authorized` | Pas d'événement `medicament` si l'enfant n'a pas `medication_authorized` = vrai |
| R3 `profiles_role_change_allowed` | Un compte relié à un enfant ne peut pas quitter le rôle `parent` |

## Dates

Toutes les dates sont en `timestamptz` (stockées en UTC). « Aujourd'hui », les filtres par jour et les heures affichées utilisent le fuseau `Pacific/Noumea` (UTC+11).

## Sécurité

La RLS est activée sur les 5 tables. Les règles d'accès (qui lit et écrit quoi) seront dans `supabase/sql/03_rls.sql` (TECH-03).
