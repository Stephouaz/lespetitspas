import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getSupabaseEnv } from "./env";

// Client Supabase côté serveur : composants serveur, Server Actions et routes.
// Pour savoir qui est connecté, utiliser supabase.auth.getUser(), jamais getSession().
export async function createClient() {
  // Toujours au moment de la visite, jamais pendant la préparation à l'avance
  // de la page : Supabase lit l'heure pour vérifier la session (Date.now()).
  await connection();
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Appelé depuis un composant serveur, qui ne peut pas écrire de cookies :
          // sans danger, car proxy.ts rafraîchit déjà la session à chaque requête.
        }
      },
    },
  });
}
