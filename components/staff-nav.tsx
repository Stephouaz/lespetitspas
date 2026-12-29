"use client";

import { LogOut, MessageSquare, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { signOut } from "@/app/login/actions";

type NavItem = { href: string; label: string; icon: LucideIcon; isActive: (path: string) => boolean };

const ITEMS: NavItem[] = [
  { href: "/staff", label: "Enfants", icon: Users, isActive: (p) => p === "/staff" || p.startsWith("/staff/children") },
  { href: "/staff/messages", label: "Messages", icon: MessageSquare, isActive: (p) => p.startsWith("/staff/messages") },
];

// Compteur rose des messages « nouveau » (masqué s'il n'y en a pas)
function CountBadge({ count, className = "" }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span className={`flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-foreground ${className}`}>
      {count}
      <span className="sr-only"> {count > 1 ? "nouveaux messages" : "nouveau message"}</span>
    </span>
  );
}

// Menu latéral (ordinateur, à partir de 1024 px)
export function SidebarNav({ newMessages }: { newMessages: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Espace équipe" className="flex flex-col gap-1">
      <p className="mb-2 px-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Espace équipe</p>
      {ITEMS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${active ? "bg-primary/25" : ""}`}
          >
            <Icon className="size-5" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            {href === "/staff/messages" && <CountBadge count={newMessages} />}
          </Link>
        );
      })}
    </nav>
  );
}

// Barre fixe en bas de l'écran (téléphone et tablette, sous 1024 px)
export function BottomNav({ newMessages }: { newMessages: number }) {
  const pathname = usePathname();
  const itemClass =
    "relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset";
  return (
    <nav
      aria-label="Espace équipe"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {ITEMS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${itemClass} ${active ? "bg-primary/25" : ""}`}>
            <span className="relative">
              <Icon className="size-6" aria-hidden="true" />
              {href === "/staff/messages" && <CountBadge count={newMessages} className="absolute -top-2 -right-3" />}
            </span>
            {label}
          </Link>
        );
      })}
      <form action={signOut} className="flex flex-1">
        <button type="submit" className={itemClass}>
          <LogOut className="size-6" aria-hidden="true" />
          Quitter
        </button>
      </form>
    </nav>
  );
}
