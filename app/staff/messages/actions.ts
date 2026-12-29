"use server";

import { refresh } from "next/cache";

import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type MessageActionResult = { ok: boolean; status?: number; error?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Changement de statut d'un message (US-06) : staff uniquement, statut seulement
// (la base n'autorise que la colonne status), et toujours vers l'avant :
// nouveau -> lu (à l'ouverture), nouveau ou lu -> traité (bouton).
async function setStatus(messageId: string, to: "lu" | "traite", from: string[]): Promise<MessageActionResult> {
  let profile;
  try {
    profile = await getCurrentProfile();
  } catch {
    return { ok: false, status: 500, error: "Impossible de vérifier votre compte. Réessayez." };
  }
  if (!profile) return { ok: false, status: 401, error: "Vous devez être connecté." };
  if (profile.role !== "staff") return { ok: false, status: 403, error: "Action réservée à l'équipe." };
  if (!UUID.test(messageId)) return { ok: false, status: 400, error: "Message introuvable." };

  const supabase = await createClient();
  const { error } = await supabase.from("messages").update({ status: to }).eq("id", messageId).in("status", from);
  if (error) return { ok: false, status: 500, error: "Le statut n'a pas pu être mis à jour. Réessayez." };

  refresh();
  return { ok: true };
}

export async function markAsRead(messageId: string) {
  return setStatus(messageId, "lu", ["nouveau"]);
}

export async function markAsTreated(messageId: string) {
  return setStatus(messageId, "traite", ["nouveau", "lu"]);
}
