import { CheckCircle2, ChevronLeft, ChevronRight, CircleSlash, MessageSquare } from "lucide-react";
import Link from "next/link";

import { ChildAvatar } from "@/components/child-avatar";
import { DayPicker } from "@/components/day-picker";
import { EventFormDialog } from "@/components/event-form-dialog";
import { EventTimeline } from "@/components/event-timeline";
import { LastUpdate } from "@/components/last-update";
import { SectionBadge } from "@/components/section-badge";
import { Card } from "@/components/ui/card";
import type { ChildSummary } from "@/lib/children";
import { formatLongDay, formatRelativeDateTime } from "@/lib/dates";
import type { ChildEvent } from "@/lib/events";

export type ChildDetailProps = {
  child: ChildSummary;
  allergies: string | null;
  medicationAuthorized: boolean;
  parentNames: string[];
  unread: { count: number; latestId: string; latestAuthor: string | null; latestAt: string } | null;
  events: ChildEvent[];
  day: string;
  today: string;
  loadedAt: string;
};

// Mise en page de la fiche enfant (US-03) ; les données viennent de la page
export function ChildDetail({ child, allergies, medicationAuthorized, parentNames, unread, events, day, today, loadedAt }: ChildDetailProps) {
  const isToday = day === today;
  const requested = day;
  const addEventButton = (
    <EventFormDialog
      childId={child.id}
      childFirstName={child.firstName}
      isToday={isToday}
      medicationAuthorized={medicationAuthorized}
    />
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-10">
      <Link
        href="/staff"
        className="inline-flex min-h-11 w-fit items-center gap-1 rounded-md text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Tous les enfants
      </Link>

      {/* Carte d'identité */}
      <Card className="flex-col gap-6 p-6 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-5">
          <ChildAvatar child={child} className="size-20 text-2xl" />
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <SectionBadge section={child.section} />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {child.firstName} {child.lastName}
            </h1>
            <p className="text-muted-foreground">
              {parentNames.length > 0 ? `Parents : ${parentNames.join(" et ")}` : "Aucun parent rattaché"}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[28rem]">
          <div className="rounded-xl bg-muted p-4">
            <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Allergies</dt>
            <dd className="mt-1 font-semibold">{allergies?.trim() || "Aucune connue"}</dd>
          </div>
          <div className="rounded-xl bg-muted p-4">
            <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Autorisation médicament
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 font-semibold">
              {medicationAuthorized ? (
                <>
                  <CheckCircle2 className="size-4" aria-hidden="true" /> Autorisé
                </>
              ) : (
                <>
                  <CircleSlash className="size-4" aria-hidden="true" /> Non autorisé
                </>
              )}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Messages non lus des parents */}
      {unread && (
        <Link
          href={`/staff/messages?id=${unread.latestId}`}
          className="flex items-center gap-4 rounded-xl bg-secondary/25 p-4 hover:bg-secondary/35 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-5"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-card">
            <MessageSquare className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-1 flex-col">
            <span className="font-heading text-lg font-semibold">
              {unread.count} {unread.count > 1 ? "messages non lus" : "message non lu"}
            </span>
            <span className="text-sm">
              {unread.latestAuthor ? `De ${unread.latestAuthor}, ` : ""}
              {formatRelativeDateTime(unread.latestAt)}
            </span>
          </span>
          <span className="hidden items-center gap-1 text-sm font-semibold sm:inline-flex">
            Voir le message
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      )}

      {/* Journée */}
      <section className="flex flex-col gap-5" aria-labelledby="day-title">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="day-title" className="text-2xl font-bold tracking-tight">
              Journée de {child.firstName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isToday ? "Les événements les plus récents apparaissent en premier." : `Journée du ${formatLongDay(requested)}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DayPicker day={requested} today={today} label={isToday ? "Aujourd'hui" : formatLongDay(requested)} />
            {addEventButton}
          </div>
        </div>

        {events.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed bg-card px-6 py-12 text-center">
            <p className="font-heading text-lg font-semibold">
              {isToday ? "Aucun événement enregistré aujourd'hui" : "Aucun événement enregistré ce jour-là."}
            </p>
            {isToday && addEventButton}
          </div>
        ) : (
          <EventTimeline events={events} />
        )}
        <LastUpdate time={loadedAt} />
      </section>
    </main>
  );
}
