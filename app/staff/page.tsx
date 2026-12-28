import { ChildrenList } from "@/components/children-list";
import { requireRole } from "@/lib/auth";
import type { ChildSummary, Section } from "@/lib/children";
import { createClient } from "@/lib/supabase/server";

// Liste de tous les enfants (US-02). Lecture protégée par la RLS : le staff voit tout.
export default async function StaffHomePage() {
  await requireRole("staff");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("children")
    .select("id, first_name, last_name, section, photo_url")
    .order("first_name");

  if (error) throw new Error("Impossible de charger la liste des enfants.");

  const children: ChildSummary[] = data.map((c) => ({
    id: c.id,
    firstName: c.first_name,
    lastName: c.last_name,
    section: c.section as Section,
    photoUrl: c.photo_url,
  }));

  const count = children.length;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Les enfants</h1>
        <p className="text-muted-foreground">
          {count} {count > 1 ? "enfants inscrits" : "enfant inscrit"} à la crèche
        </p>
      </div>
      <ChildrenList childrenList={children} />
    </main>
  );
}
