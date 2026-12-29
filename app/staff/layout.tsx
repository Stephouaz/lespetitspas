import { Suspense } from "react";

import { AppHeader } from "@/components/app-header";
import { LoadingState } from "@/components/loading-state";
import { StaffNav } from "@/components/staff-nav";
import { requireRole } from "@/lib/auth";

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

  return (
    <>
      <AppHeader firstName={profile.firstName} nav={<StaffNav />} />
      <div className="flex flex-1 flex-col">{children}</div>
    </>
  );
}
