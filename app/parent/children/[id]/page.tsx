import { redirect } from "next/navigation";

import { ParentChildDay } from "@/components/parent-child-day";
import { requireRole } from "@/lib/auth";
import type { ChildSummary, Section } from "@/lib/children";
import { formatTime, isValidDay, noumeaDay, noumeaDayBounds } from "@/lib/dates";
import { EVENT_COLUMNS, toChildEvent, type EventRow } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Journée d'un enfant pour son parent (US-09, US-11). Le rattachement est vérifié
// côté serveur (en plus de la RLS) : sinon, retour à /parent.
export default async function ParentChildPage({ params, searchParams }: PageProps<"/parent/children/[id]">) {
  await requireRole("parent");

  const { id } = await params;
  const { date } = await searchParams;
  if (!UUID.test(id)) redirect("/parent");

  const supabase = await createClient();
  const { data: isMine, error: linkError } = await supabase.rpc("is_parent_of", { p_child_id: id });
  if (linkError) throw new Error("Impossible de vérifier l'accès à cet enfant.");
  if (!isMine) redirect("/parent");

  const today = noumeaDay();
  const requested = typeof date === "string" && isValidDay(date) && date <= today ? date : today;
  const { start, end } = noumeaDayBounds(requested);

  const [childRes, eventsRes, staffRes] = await Promise.all([
    supabase.from("children").select("id, first_name, last_name, section, photo_url").eq("id", id).maybeSingle(),
    supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("child_id", id)
      .gte("created_at", start)
      .lt("created_at", end)
      .order("created_at", { ascending: false })
      .overrideTypes<EventRow[], { merge: false }>(),
    // Prénoms de l'équipe uniquement (un parent ne lit pas les profils de l'équipe)
    supabase.rpc("get_staff_first_names"),
  ]);

  if (childRes.error || eventsRes.error || staffRes.error) {
    throw new Error("Impossible de charger la journée de l'enfant.");
  }
  if (!childRes.data) redirect("/parent");

  const c = childRes.data;
  const child: ChildSummary = {
    id: c.id,
    firstName: c.first_name,
    lastName: c.last_name,
    section: c.section as Section,
    photoUrl: c.photo_url,
  };
  const staffNames = new Map<string, string | null>(
    (staffRes.data as { id: string; first_name: string | null }[]).map((s) => [s.id, s.first_name]),
  );
  const events = eventsRes.data.map((row) => toChildEvent(row, staffNames.get(row.author_id) ?? null));

  return (
    <ParentChildDay child={child} events={events} day={requested} today={today} loadedAt={formatTime(new Date())} />
  );
}
