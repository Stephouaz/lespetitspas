import { createClient } from "@/lib/supabase/server";

export type Role = "staff" | "parent";

export type CurrentProfile = {
  id: string;
  firstName: string | null;
  role: Role;
};

// Utilisateur connecté et son profil, lus côté serveur.
// getUser() vérifie la session auprès de Supabase (jamais getSession() côté serveur) ;
// le rôle est lu dans profiles.role, jamais dans les données envoyées par le navigateur.
export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, first_name, role")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error("Impossible de lire le profil de l'utilisateur connecté.");
  }

  return {
    id: profile.id,
    firstName: profile.first_name,
    role: profile.role === "staff" ? "staff" : "parent",
  };
}

// Espace d'accueil de chaque rôle
export function homePathFor(role: Role) {
  return role === "staff" ? "/staff" : "/parent";
}
