"use client";

import { CalendarDays } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

// Choix du jour affiché : « Aujourd'hui » par défaut, autres jours via le calendrier
export function DayPicker({ day, today, label }: { day: string; today: string; label: string }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <label className="relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold focus-within:ring-3 focus-within:ring-ring/50">
      <CalendarDays className="size-4" aria-hidden="true" />
      <span>{label}</span>
      <input
        type="date"
        aria-label="Choisir le jour affiché"
        value={day}
        max={today}
        onChange={(event) => {
          const value = event.target.value;
          if (!value) return;
          router.push(value === today ? pathname : `${pathname}?date=${value}`);
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
