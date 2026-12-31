import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "@/lib/supabase/env";

// Client Supabase « admin » : il CONTOURNE les règles RLS. Serveur uniquement.
// Réservé aux 3 usages prévus par AGENTS.md (section 11) :
//  1. générer le lien d'invitation d'un parent,
//  2. lire les données nécessaires à l'invitation (prénom de l'enfant, email du parent),
//  3. lire les emails des membres de l'équipe pour la notification d'un nouveau message.
// Ne jamais l'importer dans un composant client, ni l'utiliser pour autre chose.
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Le client admin Supabase ne doit jamais être utilisé dans le navigateur.");
  }
  const { url } = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error("Variable SUPABASE_SERVICE_ROLE_KEY manquante (serveur uniquement).");
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
