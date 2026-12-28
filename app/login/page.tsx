import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/login-form";
import { getCurrentProfile, homePathFor } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Connexion – Les Petits Pas",
};

// Déjà connecté : direction son espace
async function RedirectIfSignedIn() {
  const profile = await getCurrentProfile();
  if (profile) redirect(homePathFor(profile.role));
  return null;
}

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-1 flex-col lg:flex-row">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      {/* Colonne de gauche (ordinateur) : accroche du prototype */}
      <aside className="relative hidden flex-1 flex-col overflow-hidden bg-primary/25 p-12 lg:flex">
        <BrandLogo />
        <div className="my-auto flex max-w-lg flex-col gap-5">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Grandir ensemble
          </p>
          <p className="font-heading text-6xl leading-[1.05] font-bold tracking-tight">
            Chaque petit pas compte beaucoup.
          </p>
          <p className="text-lg text-muted-foreground">
            Le lien tout doux entre l&apos;équipe de la crèche et les familles.
          </p>
        </div>
        {/* Nuage décoratif */}
        <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0">
          <div className="absolute right-12 -bottom-24 size-56 rounded-full bg-card/60" />
          <div className="absolute right-44 -bottom-28 size-40 rounded-full bg-card/60" />
          <div className="absolute -right-10 -bottom-20 size-44 rounded-full bg-card/60" />
        </div>
      </aside>

      {/* Formulaire */}
      <main className="flex flex-1 flex-col bg-card px-6 py-10 sm:px-12 lg:justify-center">
        <div className="lg:hidden">
          <BrandLogo />
        </div>
        <div className="mx-auto mt-12 flex w-full max-w-md flex-col gap-8 lg:mt-0">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              Bienvenue
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Heureux de vous revoir
            </h1>
            <p className="text-muted-foreground">
              Connectez-vous à votre espace sécurisé.
            </p>
          </div>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
