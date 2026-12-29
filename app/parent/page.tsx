import { ParentHome } from "@/components/parent-home";
import { requireRole } from "@/lib/auth";
import { type ChildSummary, type Section } from "@/lib/children";
import { noumeaDay, noumeaDayBounds } from "@/lib/dates";
import { EVENT_COLUMNS, toChildEvent, type ChildEvent, type EventRow } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";

// Accueil parent (US-08) : uniquement ses propres enfants. La RLS ne renvoie
// que les enfants rattachés au parent connecté (family_members).
export default async function ParentHomePage() {
  const profile = await requireRole("parent");

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("children")
    .select("id, first_name, last_name, section, photo_url")
    .order("first_name");
  if (error) throw new Error("Impossible de charger vos enfants.");

  const children: ChildSummary[] = rows.map((c) => ({
    id: c.id,
    firstName: c.first_name,
    lastName: c.last_name,
    section: c.section as Section,
    photoUrl: c.photo_url,
  }));

  // Dernier événement du jour (heure de Nouméa) de chaque enfant
  const lastEvents = new Map<string, ChildEvent>();
  if (children.length > 0) {
    const { start, end } = noumeaDayBounds(noumeaDay());
    const { data: events, error: eventsError } = await supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .in("child_id", children.map((c) => c.id))
      .gte("created_at", start)
      .lt("created_at", end)
      .order("created_at", { ascending: false })
      .overrideTypes<EventRow[], { merge: false }>();
    if (eventsError) throw new Error("Impossible de charger la journée de vos enfants.");
    for (const row of events) {
      if (!lastEvents.has(row.child_id)) lastEvents.set(row.child_id, toChildEvent(row, null));
    }
  }

  return <ParentHome firstName={profile.firstName} childrenList={children} lastEvents={lastEvents} />;
}
