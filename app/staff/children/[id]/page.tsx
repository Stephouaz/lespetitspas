import { notFound } from "next/navigation";

import { ChildDetail } from "@/components/child-detail";
import { requireRole } from "@/lib/auth";
import type { ChildSummary, Section } from "@/lib/children";
import { formatTime, isValidDay, noumeaDay, noumeaDayBounds } from "@/lib/dates";
import type { ChildEvent, EventType } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Relation = { first_name: string | null } | { first_name: string | null }[] | null;
const firstNameOf = (rel: Relation) => (Array.isArray(rel) ? rel[0]?.first_name : rel?.first_name) ?? null;

// Fiche d'un enfant (US-03) : résumé, messages non lus, timeline du jour (heure de Nouméa)
export default async function StaffChildPage({ params, searchParams }: PageProps<"/staff/children/[id]">) {
  await requireRole("staff");

  const { id } = await params;
  const { date } = await searchParams;
  if (!UUID.test(id)) notFound();

  const today = noumeaDay();
  const requested = typeof date === "string" && isValidDay(date) && date <= today ? date : today;
  const { start, end } = noumeaDayBounds(requested);

  const supabase = await createClient();
  const [childRes, parentsRes, messagesRes, eventsRes] = await Promise.all([
    supabase
      .from("children")
      .select("id, first_name, last_name, section, allergies, medication_authorized, photo_url")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("family_members").select("profiles(first_name)").eq("child_id", id),
    supabase
      .from("messages")
      .select("id, created_at, profiles(first_name)")
      .eq("child_id", id)
      .eq("status", "nouveau")
      .order("created_at", { ascending: false }),
    supabase
      .from("events")
      .select(
        "id, type, note, created_at, meal_moment, meal_quality, nap_start, nap_end, nap_quality, activity_name, medication_name, medication_dose, medication_time, incident_type, incident_severity, profiles(first_name)",
      )
      .eq("child_id", id)
      .gte("created_at", start)
      .lt("created_at", end)
      .order("created_at", { ascending: false }),
  ]);

  if (childRes.error || parentsRes.error || messagesRes.error || eventsRes.error) {
    throw new Error("Impossible de charger la fiche de l'enfant.");
  }
  if (!childRes.data) notFound();

  const c = childRes.data;
  const child: ChildSummary = {
    id: c.id,
    firstName: c.first_name,
    lastName: c.last_name,
    section: c.section as Section,
    photoUrl: c.photo_url,
  };
  const parentNames = parentsRes.data
    .map((row) => firstNameOf(row.profiles as Relation))
    .filter((name): name is string => Boolean(name));
  const unread = messagesRes.data;
  const events: ChildEvent[] = eventsRes.data.map((e) => ({
    id: e.id,
    type: e.type as EventType,
    note: e.note,
    createdAt: e.created_at,
    authorFirstName: firstNameOf(e.profiles as Relation),
    mealMoment: e.meal_moment,
    mealQuality: e.meal_quality,
    napStart: e.nap_start,
    napEnd: e.nap_end,
    napQuality: e.nap_quality,
    activityName: e.activity_name,
    medicationName: e.medication_name,
    medicationDose: e.medication_dose,
    medicationTime: e.medication_time,
    incidentType: e.incident_type,
    incidentSeverity: e.incident_severity,
  }));

  const latest = unread[0];
  const latestAuthor = latest ? firstNameOf(latest.profiles as Relation) : null;

  return (
    <ChildDetail
      child={child}
      allergies={c.allergies}
      medicationAuthorized={c.medication_authorized}
      parentNames={parentNames}
      unread={latest ? { count: unread.length, latestId: latest.id, latestAuthor, latestAt: latest.created_at } : null}
      events={events}
      day={requested}
      today={today}
      loadedAt={formatTime(new Date())}
    />
  );
}
