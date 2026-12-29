"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Liens provisoires de l'espace équipe (remplacés par le menu latéral avec US-07)
const LINKS = [
  { href: "/staff", label: "Enfants" },
  { href: "/staff/messages", label: "Messages" },
];

export function StaffNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Espace équipe" className="flex items-center gap-1">
      {LINKS.map(({ href, label }) => {
        const active = href === "/staff" ? pathname === "/staff" || pathname.startsWith("/staff/children") : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${active ? "bg-primary/25" : ""}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
