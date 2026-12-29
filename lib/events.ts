// Événements de la journée : valeurs en base (docs/datamodel.md) et libellés affichés
import { formatDuration, formatTime } from "@/lib/dates";

export type EventType = "repas" | "sieste" | "activite" | "medicament" | "incident";

export type ChildEvent = {
  id: string;
  type: EventType;
  note: string | null;
  createdAt: string;
  authorFirstName: string | null;
  mealMoment: string | null;
  mealQuality: string | null;
  napStart: string | null;
  napEnd: string | null;
  napQuality: string | null;
  activityName: string | null;
  medicationName: string | null;
  medicationDose: string | null;
  medicationTime: string | null;
  incidentType: string | null;
  incidentSeverity: string | null;
};

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  repas: "Repas",
  sieste: "Sieste",
  activite: "Activité",
  medicament: "Médicament",
  incident: "Incident",
};

export const MEAL_MOMENTS: Record<string, string> = { matin: "Matin", midi: "Midi", gouter: "Goûter" };
export const MEAL_QUALITIES: Record<string, string> = { tout: "Tout mangé", moitie: "La moitié", peu: "Peu", rien: "Rien" };
export const NAP_QUALITIES: Record<string, string> = { calme: "Sieste calme", agitee: "Sieste agitée", reveil_precoce: "Réveil précoce" };
export const INCIDENT_TYPES: Record<string, string> = { chute: "Chute", morsure: "Morsure", fievre: "Fièvre", autre: "Autre" };
// Libellés du formulaire (backlog : léger / modéré / urgent)
export const INCIDENT_SEVERITY_CHOICES: Record<string, string> = { leger: "Léger", modere: "Modéré", urgent: "Urgent" };
// Libellés de la timeline : « Gravité légère / modérée / urgente »
export const INCIDENT_SEVERITIES: Record<string, string> = { leger: "légère", modere: "modérée", urgent: "urgente" };

const label = (map: Record<string, string>, value: string | null) => (value ? map[value] ?? value : "");

// Résumé affiché dans la timeline, et heure mise en avant
export function describeEvent(event: ChildEvent): { title: string; detail: string | null; time: string } {
  switch (event.type) {
    case "repas":
      return {
        title: `${label(MEAL_MOMENTS, event.mealMoment)} · ${label(MEAL_QUALITIES, event.mealQuality)}`,
        detail: null,
        time: formatTime(event.createdAt),
      };
    case "sieste":
      return {
        title: `${label(NAP_QUALITIES, event.napQuality)} · ${formatDuration(event.napStart!, event.napEnd!)}`,
        detail: `De ${formatTime(event.napStart!)} à ${formatTime(event.napEnd!)}`,
        time: formatTime(event.napStart!),
      };
    case "activite":
      return { title: event.activityName ?? "", detail: null, time: formatTime(event.createdAt) };
    case "medicament":
      return {
        title: `${event.medicationName} · ${event.medicationDose}`,
        detail: `Donné à ${formatTime(event.medicationTime!)}, avec l'autorisation parentale confirmée.`,
        time: formatTime(event.medicationTime!),
      };
    case "incident":
      return {
        title: `${label(INCIDENT_TYPES, event.incidentType)} · Gravité ${label(INCIDENT_SEVERITIES, event.incidentSeverity)}`,
        detail: null,
        time: formatTime(event.createdAt),
      };
  }
}
