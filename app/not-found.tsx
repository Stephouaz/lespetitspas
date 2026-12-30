import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

// Adresse inconnue (US-12) : message clair en français et retour à l'accueil.
// « / » renvoie vers la connexion, qui redirige un utilisateur connecté vers son espace.
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <BrandLogo />
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Cette page est introuvable</h1>
        <p className="text-muted-foreground">
          Le lien est peut-être incomplet, ou la page n&apos;existe plus. Pas d&apos;inquiétude, vous pouvez
          revenir à l&apos;accueil.
        </p>
      </div>
      <Button asChild variant="action" className="h-11 px-6">
        <Link href="/">Revenir à l&apos;accueil</Link>
      </Button>
    </main>
  );
}
