import { Send } from "lucide-react";
import Link from "next/link";

import { ParentChildCard } from "@/components/parent-child-card";
import { Button } from "@/components/ui/button";
import { joinNames, withDe, type ChildSummary } from "@/lib/children";
import type { ChildEvent } from "@/lib/events";

// Accueil parent (US-08) : bandeau de bienvenue et cartes des enfants
export function ParentHome({
  firstName,
  childrenList,
  lastEvents,
}: {
  firstName: string | null;
  childrenList: ChildSummary[];
  lastEvents: Map<string, ChildEvent>;
}) {
  const name = firstName?.trim();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Mon espace</h1>
        <p className="text-muted-foreground">Les nouvelles de mes enfants</p>
      </div>

      <section
        aria-labelledby="welcome-title"
        className="flex flex-col gap-5 rounded-2xl bg-primary/25 p-6 sm:p-8 md:flex-row md:items-center md:justify-between"
      >
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-widest uppercase">Bonjour{name ? ` ${name}` : ""}</p>
          <h2 id="welcome-title" className="text-2xl font-bold tracking-tight">
            Une belle journée commence
          </h2>
          {childrenList.length > 0 && (
            <p className="text-muted-foreground">
              Retrouvez les nouvelles {withDe(joinNames(childrenList.map((c) => c.firstName)))} au fil de la journée.
            </p>
          )}
        </div>
        <Button asChild variant="action" className="h-12 shrink-0 px-6 text-base">
          <Link href="/parent/messages/new">
            <Send aria-hidden="true" />
            Envoyer un message à l&apos;équipe
          </Link>
        </Button>
      </section>

      <section aria-labelledby="children-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="children-title" className="text-2xl font-bold tracking-tight">
            Mes enfants
          </h2>
          <p className="text-muted-foreground">Les dernières nouvelles de la crèche.</p>
        </div>

        {childrenList.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
            <p className="font-heading text-lg font-semibold">Aucun enfant n&apos;est encore rattaché à votre compte</p>
            <p className="max-w-md text-muted-foreground">
              Contactez l&apos;équipe de la crèche : elle reliera votre compte à votre enfant pour que vous puissiez suivre sa journée.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {childrenList.map((child) => (
              <li key={child.id} className="flex flex-col">
                <ParentChildCard child={child} lastEvent={lastEvents.get(child.id) ?? null} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
