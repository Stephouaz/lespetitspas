import { LogOut } from "lucide-react";

import { signOut } from "@/app/login/actions";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

// Bandeau de l'espace parent : logo, prénom, déconnexion
export function AppHeader({ firstName }: { firstName: string | null }) {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <BrandLogo />
        <div className="flex items-center gap-3">
          {firstName && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {firstName}
            </span>
          )}
          <form action={signOut}>
            <Button type="submit" variant="outline" className="h-10 px-3">
              <LogOut aria-hidden="true" />
              Se déconnecter
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
