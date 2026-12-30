import { ParentMessages } from "@/components/parent-messages";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Relation = { first_name: string | null } | { first_name: string | null }[] | null;
const firstNameOf = (rel: Relation) => (Array.isArray(rel) ? rel[0]?.first_name : rel?.first_name) ?? null;

// Envoi d'un message à l'équipe et historique (US-10). La RLS ne renvoie au parent
// que ses enfants et ses propres messages ; le filtre sur l'auteur est ajouté en plus.
export default async function ParentNewMessagePage() {
  const profile = await requireRole("parent");

  const supabase = await createClient();
  const [childrenRes, messagesRes] = await Promise.all([
    supabase.from("children").select("id, first_name").order("first_name"),
    supabase
      .from("messages")
      .select("id, content, created_at, children(first_name)")
      .eq("author_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);
  if (childrenRes.error || messagesRes.error) throw new Error("Impossible de charger vos messages.");

  return (
    <ParentMessages
      childrenList={childrenRes.data.map((c) => ({ id: c.id, firstName: c.first_name }))}
      messages={messagesRes.data.map((m) => ({
        id: m.id,
        content: m.content,
        createdAt: m.created_at,
        childFirstName: firstNameOf(m.children as Relation),
      }))}
    />
  );
}
