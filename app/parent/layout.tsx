import { Suspense } from "react";

import { AppHeader } from "@/components/app-header";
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
    <>
      <AppHeader firstName={profile.firstName} />
      <div className="flex flex-1 flex-col">{children}</div>
    </>
  );
}
