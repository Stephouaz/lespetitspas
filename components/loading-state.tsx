// Affichage pendant le chargement d'une page
export function LoadingState() {
  return (
    <div
      role="status"
      className="flex flex-1 items-center justify-center px-6 py-16 text-muted-foreground"
    >
      Chargement…
    </div>
  );
}
