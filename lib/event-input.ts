// Vérification des champs du formulaire « Nouvel événement ».
// Utilisée par la Server Action : rien n'est écrit si une vérification échoue.
import { noumeaTimeToUtc } from "@/lib/dates";
import {
  INCIDENT_SEVERITIES,
  INCIDENT_TYPES,
  MEAL_MOMENTS,
  MEAL_QUALITIES,
  NAP_QUALITIES,
  type EventType,
} from "@/lib/events";

export const NOTE_MAX = 500;
const NAME_MAX = 100;
const DOSE_MAX = 50;
const EVENT_TYPES: EventType[] = ["repas", "sieste", "activite", "medicament", "incident"];

export type EventFieldErrors = Partial<Record<string, string>>;

// Colonnes de la table events (docs/datamodel.md), sans l'auteur ni l'enfant :
// ceux-ci sont fixés par le serveur.
export type EventInsert = {
  type: EventType;
  note: string | null;
  meal_moment?: string;
  meal_quality?: string;
  nap_start?: string;
  nap_end?: string;
  nap_quality?: string;
  activity_name?: string;
  medication_name?: string;
  medication_dose?: string;
  medication_time?: string;
  parental_consent_confirmed?: boolean;
  incident_type?: string;
  incident_severity?: string;
};

const text = (fd: FormData, name: string) => String(fd.get(name) ?? "").trim();
const isTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export function parseEventForm(
  fd: FormData,
  day: string,
): { ok: true; data: EventInsert } | { ok: false; fieldErrors: EventFieldErrors } {
  const errors: EventFieldErrors = {};
  const type = text(fd, "type") as EventType;
  if (!EVENT_TYPES.includes(type)) {
    return { ok: false, fieldErrors: { type: "Choisissez le type d'événement." } };
  }

  const note = text(fd, "note");
  if (note.length > NOTE_MAX) errors.note = `La note ne doit pas dépasser ${NOTE_MAX} caractères.`;
  const data: EventInsert = { type, note: note || null };

  const choice = (name: string, allowed: Record<string, string>, message: string) => {
    const value = text(fd, name);
    if (!(value in allowed)) errors[name] = message;
    return value;
  };
  const required = (name: string, max: number, message: string) => {
    const value = text(fd, name);
    if (!value) errors[name] = message;
    else if (value.length > max) errors[name] = `${max} caractères maximum.`;
    return value;
  };
  const time = (name: string, message: string) => {
    const value = text(fd, name);
    if (!isTime(value)) errors[name] = message;
    return value;
  };

  switch (type) {
    case "repas":
      data.meal_moment = choice("meal_moment", MEAL_MOMENTS, "Choisissez le moment du repas.");
      data.meal_quality = choice("meal_quality", MEAL_QUALITIES, "Indiquez ce que l'enfant a mangé.");
      break;
    case "sieste": {
      const start = time("nap_start", "Indiquez l'heure de début.");
      const end = time("nap_end", "Indiquez l'heure de fin.");
      data.nap_quality = choice("nap_quality", NAP_QUALITIES, "Choisissez la qualité de la sieste.");
      if (isTime(start) && isTime(end)) {
        if (end <= start) errors.nap_end = "L'heure de fin doit être après l'heure de début.";
        data.nap_start = noumeaTimeToUtc(day, start);
        data.nap_end = noumeaTimeToUtc(day, end);
      }
      break;
    }
    case "activite":
      data.activity_name = required("activity_name", NAME_MAX, "Indiquez le nom de l'activité.");
      break;
    case "medicament": {
      data.medication_name = required("medication_name", NAME_MAX, "Indiquez le nom du médicament.");
      data.medication_dose = required("medication_dose", DOSE_MAX, "Indiquez la dose.");
      const at = time("medication_time", "Indiquez l'heure.");
      if (isTime(at)) data.medication_time = noumeaTimeToUtc(day, at);
      data.parental_consent_confirmed = fd.get("parental_consent_confirmed") === "on";
      if (!data.parental_consent_confirmed) {
        errors.parental_consent_confirmed =
          "Confirmez l'autorisation parentale pour pouvoir enregistrer ce médicament.";
      }
      break;
    }
    case "incident":
      data.incident_type = choice("incident_type", INCIDENT_TYPES, "Choisissez le type d'incident.");
      data.incident_severity = choice("incident_severity", INCIDENT_SEVERITIES, "Choisissez la gravité.");
      break;
  }

  return Object.keys(errors).length > 0 ? { ok: false, fieldErrors: errors } : { ok: true, data };
}
