"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { ChildCard } from "@/components/child-card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { filterChildren, SECTIONS, type ChildSummary, type Section } from "@/lib/children";

// Onglets : texte lisible (contraste ≥ 4,5) et onglet actif sur fond blanc
const tabClass = "px-4 font-normal text-foreground data-active:bg-card data-active:font-semibold";

// Recherche et filtre instantanés, dans le navigateur, sur la liste chargée par le serveur
export function ChildrenList({ childrenList }: { childrenList: ChildSummary[] }) {
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<Section | "all">("all");

  if (childrenList.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
        <p className="font-heading text-lg font-semibold">Aucun enfant pour le moment.</p>
        <p className="max-w-md text-muted-foreground">
          Les fiches des enfants sont créées par l&apos;équipe technique directement dans la base de données.
        </p>
      </div>
    );
  }

  const visible = filterChildren(childrenList, query, section);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Rechercher un enfant"
            placeholder="Rechercher un enfant…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 bg-card pr-4 pl-12"
          />
        </div>
        <Tabs value={section} onValueChange={(value) => setSection(value as Section | "all")}>
          <TabsList aria-label="Filtrer par section" className="h-12! w-full bg-primary/15 md:w-fit">
            <TabsTrigger value="all" className={tabClass}>Toutes</TabsTrigger>
            {SECTIONS.map((s) => (
              <TabsTrigger key={s.value} value={s.value} className={tabClass}>
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {visible.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
          <p className="font-heading text-lg font-semibold">
            {query.trim()
              ? `Aucun enfant ne correspond à « ${query.trim()} ».`
              : "Aucun enfant dans cette section."}
          </p>
          <p className="text-muted-foreground">Vérifiez l&apos;orthographe ou changez de section.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Liste des enfants">
          {visible.map((child) => (
            <li key={child.id}>
              <ChildCard child={child} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
