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

// Colonnes lues pour afficher un événement (sans l'auteur)
export const EVENT_COLUMNS =
  "id, child_id, author_id, type, note, created_at, meal_moment, meal_quality, nap_start, nap_end, nap_quality, activity_name, medication_name, medication_dose, medication_time, incident_type, incident_severity";

export type EventRow = {
  id: string;
  child_id: string;
  author_id: string;
  type: string;
  note: string | null;
  created_at: string;
  meal_moment: string | null;
  meal_quality: string | null;
  nap_start: string | null;
  nap_end: string | null;
  nap_quality: string | null;
  activity_name: string | null;
  medication_name: string | null;
  medication_dose: string | null;
  medication_time: string | null;
  incident_type: string | null;
  incident_severity: string | null;
};

export function toChildEvent(row: EventRow, authorFirstName: string | null): ChildEvent {
  return {
    id: row.id,
    type: row.type as EventType,
    note: row.note,
    createdAt: row.created_at,
    authorFirstName,
    mealMoment: row.meal_moment,
    mealQuality: row.meal_quality,
    napStart: row.nap_start,
    napEnd: row.nap_end,
    napQuality: row.nap_quality,
    activityName: row.activity_name,
    medicationName: row.medication_name,
    medicationDose: row.medication_dose,
    medicationTime: row.medication_time,
    incidentType: row.incident_type,
    incidentSeverity: row.incident_severity,
  };
}
