import { LogOut } from "lucide-react";

import { signOut } from "@/app/login/actions";
import { BottomNav, SidebarNav, type Space } from "@/components/app-nav";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

const ROLE_LABELS: Record<Space, string> = { staff: "Équipe", parent: "Parent" };

// Mise en page commune aux espaces équipe et parent (US-07) : menu latéral
// sur ordinateur, barre fixe en bas sur téléphone et tablette.
export function AppShell({
  space,
  firstName,
  newMessages = 0,
  children,
}: {
  space: Space;
  firstName: string | null;
  newMessages?: number;
  children: React.ReactNode;
}) {
  const initial = (firstName?.trim().charAt(0) || "?").toUpperCase();
  return (
    <div className="flex min-h-svh flex-1">
      {/* Menu latéral : ordinateur */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-8 border-r bg-card p-5 lg:flex">
        <BrandLogo />
        <SidebarNav space={space} newMessages={newMessages} />
        <div className="mt-auto flex items-center gap-3 border-t pt-4">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary font-semibold">
            {initial}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">{firstName ?? ROLE_LABELS[space]}</span>
            <span className="text-xs text-muted-foreground">{ROLE_LABELS[space]}</span>
          </div>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="icon" className="size-11" aria-label="Se déconnecter">
              <LogOut aria-hidden="true" />
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Bandeau : téléphone et tablette */}
        <header className="border-b bg-card px-4 py-3 sm:px-6 lg:hidden">
          <BrandLogo />
        </header>
        {/* Place réservée sous le contenu pour la barre du bas (et le bas des iPhone) */}
        <div className="flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">{children}</div>
      </div>

      <BottomNav space={space} newMessages={newMessages} />
    </div>
  );
}
