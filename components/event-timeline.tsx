import { Moon, Pill, Shapes, TriangleAlert, Utensils, type LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { describeEvent, EVENT_TYPE_LABELS, type ChildEvent, type EventType } from "@/lib/events";

// Icône et couleur par type (charte « Nuage »), texte toujours marine
export const EVENT_TYPE_STYLES: Record<EventType, { icon: LucideIcon; className: string }> = {
  repas: { icon: Utensils, className: "bg-accent/35" },
  sieste: { icon: Moon, className: "bg-primary/35" },
  activite: { icon: Shapes, className: "bg-secondary/35" },
  medicament: { icon: Pill, className: "border border-foreground bg-card" },
  incident: { icon: TriangleAlert, className: "bg-destructive/45" },
};

// Timeline verticale, du plus récent au plus ancien (l'ordre vient de la requête)
export function EventTimeline({ events }: { events: ChildEvent[] }) {
  return (
    <ol className="flex flex-col gap-4" aria-label="Événements de la journée">
      {events.map((event, index) => {
        const { icon: Icon, className } = EVENT_TYPE_STYLES[event.type];
        const { title, detail, time } = describeEvent(event);
        return (
          <li key={event.id} className="relative flex gap-3 sm:gap-4">
            {index < events.length - 1 && (
              <span aria-hidden="true" className="absolute top-12 bottom-[-1rem] left-6 w-px bg-border" />
            )}
            <div className={`z-10 flex size-12 shrink-0 items-center justify-center rounded-xl ${className}`}>
              <Icon className="size-5 text-foreground" aria-hidden="true" />
            </div>
            <Card className="flex-1 gap-2 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {EVENT_TYPE_LABELS[event.type]}
                  </span>
                  <span className="font-heading text-lg font-semibold">{title}</span>
                </div>
                <time className="shrink-0 rounded-lg bg-muted px-2.5 py-1 text-sm font-semibold">{time}</time>
              </div>
              {detail && <p className="text-muted-foreground">{detail}</p>}
              {event.note && <p className="whitespace-pre-line">{event.note}</p>}
              {event.authorFirstName && (
                <p className="text-sm text-muted-foreground">Noté par {event.authorFirstName}</p>
              )}
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
