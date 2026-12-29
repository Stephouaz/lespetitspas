// Dates et heures : toujours au fuseau de Nouméa (AGENTS.md, section 9),
// jamais au fuseau de la machine. Les dates sont stockées en UTC.

export const TIME_ZONE = "Pacific/Noumea";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

const longDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

// Jour (AAAA-MM-JJ) à Nouméa pour un instant donné
export function noumeaDay(date: Date | string = new Date()) {
  return dayFormatter.format(new Date(date));
}

export function isValidDay(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Écart (en ms) entre l'heure de Nouméa et l'UTC à un instant donné
function zoneOffsetMs(utcMs: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - utcMs;
}

// Minuit à Nouméa pour un jour AAAA-MM-JJ, exprimé en UTC
function noumeaMidnightUtc(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d);
  return new Date(guess - zoneOffsetMs(guess));
}

// Début (inclus) et fin (exclue) d'une journée de Nouméa, en UTC
export function noumeaDayBounds(day: string) {
  const start = noumeaMidnightUtc(day);
  const [y, m, d] = day.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  return { start: start.toISOString(), end: noumeaMidnightUtc(next).toISOString() };
}

// « 16:10 », heure de Nouméa
export function formatTime(date: Date | string) {
  return timeFormatter.format(new Date(date));
}

// « lundi 28 décembre »
export function formatLongDay(day: string) {
  return longDayFormatter.format(noumeaMidnightUtc(day));
}

// « aujourd'hui à 08:12 » ou « le 27/12 à 08:12 »
export function formatRelativeDateTime(date: Date | string, now: Date = new Date()) {
  const time = formatTime(date);
  if (noumeaDay(date) === noumeaDay(now)) return `aujourd'hui à ${time}`;
  const [, m, d] = noumeaDay(date).split("-");
  return `le ${d}/${m} à ${time}`;
}

// Durée de sieste : « 45 min », « 1 h », « 1 h 15 »
export function formatDuration(start: Date | string, end: Date | string) {
  const minutes = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
  const h = Math.floor(minutes / 60);
  const min = minutes % 60;
  if (h === 0) return `${min} min`;
  return min === 0 ? `${h} h` : `${h} h ${String(min).padStart(2, "0")}`;
}

// Heure de Nouméa saisie (« 09:40 ») pour un jour AAAA-MM-JJ -> instant UTC (ISO)
export function noumeaTimeToUtc(day: string, time: string) {
  const [h, m] = time.split(":").map(Number);
  const midnight = noumeaMidnightUtc(day).getTime();
  return new Date(midnight + (h * 60 + m) * 60000).toISOString();
}

// Heure actuelle à Nouméa, « HH:mm » (pour préremplir un champ)
export function noumeaNowTime(now: Date = new Date()) {
  return formatTime(now);
}

const shortDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});

// « Aujourd'hui, 08:14 », « Hier, 17:42 » ou « lun. 28 déc., 09:08 » (heure de Nouméa)
export function formatMessageDate(date: Date | string, now: Date = new Date()) {
  const day = noumeaDay(date);
  const today = noumeaDay(now);
  const [y, m, d] = today.split("-").map(Number);
  const yesterday = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
  const time = formatTime(date);
  if (day === today) return `Aujourd'hui, ${time}`;
  if (day === yesterday) return `Hier, ${time}`;
  return `${shortDayFormatter.format(new Date(date))}, ${time}`;
}
