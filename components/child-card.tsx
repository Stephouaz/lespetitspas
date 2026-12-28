import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { ChildAvatar } from "@/components/child-avatar";
import { SectionBadge } from "@/components/section-badge";
import { Card } from "@/components/ui/card";
import type { ChildSummary } from "@/lib/children";

// Carte d'un enfant dans la liste de l'équipe, cliquable vers sa fiche
export function ChildCard({ child }: { child: ChildSummary }) {
  return (
    <Link
      href={`/staff/children/${child.id}`}
      className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="flex-row items-center gap-4 p-5 transition-shadow group-hover:shadow-md">
        <ChildAvatar child={child} className="size-14 text-lg" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <span className="truncate font-heading text-lg font-semibold">
            {child.firstName} {child.lastName}
          </span>
          <SectionBadge section={child.section} />
        </div>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Card>
    </Link>
  );
}
