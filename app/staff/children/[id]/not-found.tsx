import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function ChildNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Cet enfant est introuvable</h1>
      <p className="text-muted-foreground">
        Le lien est peut-être incomplet, ou la fiche n&apos;existe plus.
      </p>
      <Button asChild variant="action" className="h-11 px-6">
        <Link href="/staff">Revenir à la liste des enfants</Link>
      </Button>
    </main>
  );
}
