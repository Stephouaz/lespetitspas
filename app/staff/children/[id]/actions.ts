"use server";

import { refresh } from "next/cache";

import { getCurrentProfile } from "@/lib/auth";
import { noumeaDay } from "@/lib/dates";
import { parseEventForm, type EventFieldErrors } from "@/lib/event-input";
import { createClient } from "@/lib/supabase/server";

export type AddEventState = {
  ok: boolean;
  status?: number;
  error?: string;
  fieldErrors?: EventFieldErrors;
  savedAt?: number;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Ajout d'un événement (US-04). Toutes les vérifications sont refaites ici,
// en plus des règles RLS : l'écran ne suffit jamais à protéger les données.
export async function addEvent(_prev: AddEventState, formData: FormData): Promise<AddEventState> {
  // 1. Connecté, et rôle « staff » lu dans profiles.role (jamais dans le formulaire)
  let profile;
  try {
    profile = await getCurrentProfile();
  } catch {
    return { ok: false, status: 500, error: "Impossible de vérifier votre compte. Réessayez." };
  }
  if (!profile) return { ok: false, status: 401, error: "Vous devez être connecté." };
  if (profile.role !== "staff") return { ok: false, status: 403, error: "Action réservée à l'équipe." };

  // 2. Enfant existant
  const childId = String(formData.get("child_id") ?? "");
  if (!UUID.test(childId)) return { ok: false, status: 400, error: "Enfant introuvable." };

  const supabase = await createClient();
  const { data: child, error: childError } = await supabase
    .from("children")
    .select("id, medication_authorized")
    .eq("id", childId)
    .maybeSingle();
  if (childError) return { ok: false, status: 500, error: "Impossible de vérifier la fiche de l'enfant. Réessayez." };
  if (!child) return { ok: false, status: 404, error: "Enfant introuvable." };

  // 3. Champs vérifiés ; les heures saisies sont des heures de Nouméa, aujourd'hui
  const parsed = parseEventForm(formData, noumeaDay());
  if (!parsed.ok) return { ok: false, status: 400, fieldErrors: parsed.fieldErrors };

  // 4. Médicament : case cochée ET autorisation de l'enfant (US-05)
  if (parsed.data.type === "medicament") {
    if (!parsed.data.parental_consent_confirmed) {
      return { ok: false, status: 403, error: "Confirmez l'autorisation parentale pour enregistrer ce médicament." };
    }
    if (!child.medication_authorized) {
      return { ok: false, status: 403, error: "Cet enfant n'a pas d'autorisation parentale pour les médicaments." };
    }
  }

  // 5. Insertion : l'auteur est la personne connectée, fixé ici par le serveur
  const { error } = await supabase
    .from("events")
    .insert({ ...parsed.data, child_id: child.id, author_id: profile.id });
  if (error) {
    return { ok: false, status: 500, error: "L'événement n'a pas pu être enregistré. Réessayez dans un instant." };
  }

  refresh();
  return { ok: true, savedAt: Date.now() };
}
