import type { Metadata } from "next";

import { MessagesInbox } from "@/components/messages-inbox";
import { requireRole } from "@/lib/auth";
import type { MessageStatus, StaffMessage } from "@/lib/messages";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Messages – Les Petits Pas" };

type Relation = { first_name: string | null } | { first_name: string | null }[] | null;
const firstNameOf = (rel: Relation) => (Array.isArray(rel) ? rel[0]?.first_name : rel?.first_name) ?? null;

// Messages des parents (US-06), du plus récent au plus ancien. Lecture protégée par la RLS.
export default async function StaffMessagesPage({ searchParams }: PageProps<"/staff/messages">) {
  await requireRole("staff");
  const { id } = await searchParams;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("id, content, status, created_at, children(first_name), profiles(first_name)")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Impossible de charger les messages.");

  const messages: StaffMessage[] = data.map((m) => ({
    id: m.id,
    content: m.content,
    status: m.status as MessageStatus,
    createdAt: m.created_at,
    childFirstName: firstNameOf(m.children as Relation),
    parentFirstName: firstNameOf(m.profiles as Relation),
  }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Messages des parents</h1>
        <p className="text-muted-foreground">Les informations reçues des familles</p>
      </div>
      <MessagesInbox messages={messages} initialId={typeof id === "string" ? id : null} />
    </main>
  );
}
