"use server";

import { redirect } from "next/navigation";

import { getCurrentProfile, homePathFor } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string | null; email: string };

const INVALID_CREDENTIALS = "Email ou mot de passe incorrect";

export async function signIn(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: INVALID_CREDENTIALS, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Identifiants refusés (ou email non confirmé) : message imposé par le backlog
    if (error.status === 400 || error.status === 401 || error.status === 422) {
      return { error: INVALID_CREDENTIALS, email };
    }
    return {
      error:
        "Connexion impossible pour le moment. Vérifiez votre connexion internet, puis réessayez.",
      email,
    };
  }

  // Le rôle est lu dans profiles.role, côté serveur
  let destination: string;
  try {
    const profile = await getCurrentProfile();
    if (!profile) return { error: INVALID_CREDENTIALS, email };
    destination = homePathFor(profile.role);
  } catch {
    await supabase.auth.signOut();
    return {
      error:
        "Votre compte n'a pas pu être chargé. Réessayez dans un instant ou contactez la crèche.",
      email,
    };
  }

  redirect(destination);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
