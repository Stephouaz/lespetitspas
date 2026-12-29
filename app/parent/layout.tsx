import { Suspense } from "react";

import { AppShell } from "@/components/app-shell";
import { LoadingState } from "@/components/loading-state";
import { requireRole } from "@/lib/auth";

// Espace réservé au rôle « parent » : vérification côté serveur à chaque page
export default function ParentLayout({ children }: LayoutProps<"/parent">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <Suspense fallback={<LoadingState />}>
        <ParentGuard>{children}</ParentGuard>
      </Suspense>
    </div>
  );
}

async function ParentGuard({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("parent");

  return (
    <AppShell space="parent" firstName={profile.firstName}>
      {children}
    </AppShell>
  );
}
