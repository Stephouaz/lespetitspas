import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseEnv } from "./env";

// Rafraîchit la session Supabase à chaque requête et recopie les cookies mis à jour.
// Ne fait aucune redirection : la vérification des rôles se fait dans les layouts
// /staff et /parent (AGENTS.md, section 11).
export async function updateSession(request: NextRequest) {
  const { url, anonKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // En-têtes anti-cache fournis par Supabase quand la session change
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // getUser() vérifie la session auprès de Supabase et la renouvelle si besoin.
  // Ne rien placer entre la création du client et cet appel.
  await supabase.auth.getUser();

  return response;
}
