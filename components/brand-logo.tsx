import { Cloud } from "lucide-react";

// Logo « Les Petits Pas » du prototype : nuage dans un carré blanc arrondi
export function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-11 items-center justify-center rounded-xl bg-card shadow-sm">
        <Cloud className="size-6 text-foreground" aria-hidden="true" />
      </div>
      <div className="flex flex-col">
        <span className="font-heading text-lg leading-tight font-bold">
          Les Petits Pas
        </span>
        <span className="text-xs tracking-wide text-muted-foreground uppercase">
          Crèche associative
        </span>
      </div>
    </div>
  );
}
