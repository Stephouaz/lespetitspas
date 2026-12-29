import { RefreshCw } from "lucide-react";

// US-17 : heure de chargement de la page (Nouméa), pour savoir s'il faut recharger
export function LastUpdate({ time }: { time: string }) {
  return (
    <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
      <RefreshCw className="size-4" aria-hidden="true" />
      Dernière mise à jour à {time}
    </p>
  );
}
