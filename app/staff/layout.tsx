import { Suspense } from "react";

import { AppShell } from "@/components/app-shell";
import { LoadingState } from "@/components/loading-state";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Espace réservé au rôle « staff » : vérification côté serveur à chaque page
export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <Suspense fallback={<LoadingState />}>
        <StaffGuard>{children}</StaffGuard>
      </Suspense>
    </div>
  );
}

async function StaffGuard({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("staff");

  // Nombre de messages « nouveau » pour le compteur du menu (recalculé à chaque page)
  const supabase = await createClient();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("status", "nouveau");

  return (
    <AppShell space="staff" firstName={profile.firstName} newMessages={count ?? 0}>
      {children}
    </AppShell>
  );
}
