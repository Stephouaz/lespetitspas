import { ChevronRight, Sun } from "lucide-react";
import Link from "next/link";

import { ChildAvatar } from "@/components/child-avatar";
import { EVENT_TYPE_STYLES } from "@/components/event-timeline";
import { SectionBadge } from "@/components/section-badge";
import { Card } from "@/components/ui/card";
import type { ChildSummary } from "@/lib/children";
import { describeEvent, type ChildEvent } from "@/lib/events";

// Carte d'un enfant dans l'espace parent (US-08) : dernier événement du jour,
// cliquable vers la journée de l'enfant
export function ParentChildCard({ child, lastEvent }: { child: ChildSummary; lastEvent: ChildEvent | null }) {
  const style = lastEvent ? EVENT_TYPE_STYLES[lastEvent.type] : null;
  const Icon = style?.icon ?? Sun;
  const summary = lastEvent ? describeEvent(lastEvent) : null;

  return (
    <Link
      href={`/parent/children/${child.id}`}
      className="group flex flex-1 flex-col rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="flex-1 gap-5 p-5 transition-shadow group-hover:shadow-md">
        <div className="flex items-center gap-4">
          <ChildAvatar child={child} className="size-16 text-xl" />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
            <SectionBadge section={child.section} />
            <span className="font-heading text-lg font-semibold">
              {child.firstName} {child.lastName}
            </span>
          </div>
          <ChevronRight className="size-5 shrink-0 self-start text-muted-foreground" aria-hidden="true" />
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-muted p-4">
          <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${style?.className ?? "bg-card"}`}
          >
            <Icon className="size-5 text-foreground" />
          </span>
          {summary && lastEvent ? (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">Dernier événement · {summary.time}</span>
              <span className="font-semibold">{summary.title}</span>
              {lastEvent.note && <span className="line-clamp-2 text-sm text-muted-foreground">{lastEvent.note}</span>}
            </div>
          ) : (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-semibold">Pas encore de nouvelles aujourd&apos;hui</span>
              <span className="text-sm text-muted-foreground">L&apos;équipe partagera ici les moments de sa journée.</span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
