import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { ChildAvatar } from "@/components/child-avatar";
import { DayPicker } from "@/components/day-picker";
import { EventTimeline } from "@/components/event-timeline";
import { LastUpdate } from "@/components/last-update";
import { SectionBadge } from "@/components/section-badge";
import { Card } from "@/components/ui/card";
import { withDe, type ChildSummary } from "@/lib/children";
import { formatLongDay } from "@/lib/dates";
import type { ChildEvent } from "@/lib/events";

// Journée d'un enfant vue par son parent (US-09), du plus récent au plus ancien
export function ParentChildDay({
  child,
  events,
  day,
  today,
  loadedAt,
}: {
  child: ChildSummary;
  events: ChildEvent[];
  day: string;
  today: string;
  loadedAt: string;
}) {
  const isToday = day === today;
  const ofChild = withDe(child.firstName);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-10">
      <Link
        href="/parent"
        className="flex h-11 w-fit items-center gap-1 rounded-lg pr-2 font-semibold text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
        Mes enfants
      </Link>

      <Card className="gap-5 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <ChildAvatar child={child} className="size-16 text-xl sm:size-20 sm:text-2xl" />
          <div className="flex min-w-0 flex-col items-start gap-2">
            <SectionBadge section={child.section} />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">La journée {ofChild}</h1>
            {!isToday && <p className="text-sm text-muted-foreground">Journée du {formatLongDay(day)}</p>}
          </div>
        </div>
        <DayPicker day={day} today={today} label={isToday ? "Aujourd'hui" : formatLongDay(day)} />
      </Card>

      {events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <p className="font-heading text-lg font-semibold">
            {isToday ? `La journée ${ofChild} n'a pas encore commencé` : "Aucun événement enregistré ce jour-là."}
          </p>
          {isToday && (
            <p className="max-w-md text-muted-foreground">
              L&apos;équipe ajoutera ici les repas, siestes et activités au fil de la journée.
            </p>
          )}
        </div>
      ) : (
        <EventTimeline events={events} />
      )}

      <LastUpdate time={loadedAt} />
    </main>
  );
}
