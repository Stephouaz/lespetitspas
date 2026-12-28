"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// Affichage d'erreur commun (AGENTS.md : jamais d'écran blanc, toujours « Réessayer »)
export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h2 className="text-2xl font-bold">Oups, un petit nuage passe…</h2>
      <p className="text-muted-foreground">
        Nous n&apos;arrivons pas à afficher cette page pour le moment. Vérifiez
        votre connexion internet, puis réessayez.
      </p>
      <Button variant="action" className="h-11 px-6" onClick={() => retry()}>
        Réessayer
      </Button>
    </div>
  );
}
