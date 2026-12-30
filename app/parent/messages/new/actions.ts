"use server";

import { refresh } from "next/cache";

import { getCurrentProfile } from "@/lib/auth";
import { parseMessageForm, type MessageFieldErrors } from "@/lib/message-input";
import { createClient } from "@/lib/supabase/server";

export type SendMessageState = {
  ok: boolean;
  status?: number;
  error?: string;
  fieldErrors?: MessageFieldErrors;
  sentAt?: number;
};

// Envoi d'un message par un parent (US-10, US-11). Toutes les vérifications sont
// refaites ici, en plus des règles RLS : l'écran ne suffit jamais à protéger les données.
export async function sendMessage(_prev: SendMessageState, formData: FormData): Promise<SendMessageState> {
  // 1. Connecté, et rôle « parent » lu dans profiles.role (jamais dans le formulaire)
  let profile;
  try {
    profile = await getCurrentProfile();
  } catch {
    return { ok: false, status: 500, error: "Impossible de vérifier votre compte. Réessayez." };
  }
  if (!profile) return { ok: false, status: 401, error: "Vous devez être connecté." };
  if (profile.role !== "parent") return { ok: false, status: 403, error: "Action réservée aux parents." };

  // 2. Données reçues : enfant choisi, texte de 1 à 500 caractères
  const parsed = parseMessageForm(formData.get("childId"), formData.get("content"));
  if (!parsed.ok) return { ok: false, status: 400, fieldErrors: parsed.fieldErrors };

  // 3. L'enfant doit être le sien (décision C5)
  const supabase = await createClient();
  const { data: isMine, error: linkError } = await supabase.rpc("is_parent_of", { p_child_id: parsed.childId });
  if (linkError) return { ok: false, status: 500, error: "Votre message n'a pas pu être envoyé. Réessayez." };
  if (!isMine) {
    return { ok: false, status: 403, error: "Vous ne pouvez écrire que pour vos propres enfants." };
  }

  // 4. Enregistrement : auteur et statut « nouveau » fixés ici par le serveur
  const { error } = await supabase.from("messages").insert({
    child_id: parsed.childId,
    author_id: profile.id,
    content: parsed.content,
    status: "nouveau",
  });
  if (error) return { ok: false, status: 500, error: "Votre message n'a pas pu être envoyé. Réessayez." };

  // TODO Phase 7 : envoyer un email Resend au staff ici

  refresh();
  return { ok: true, sentAt: Date.now() };
}
