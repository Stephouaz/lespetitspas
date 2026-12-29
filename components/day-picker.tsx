"use client";

import { CalendarDays } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Choix du jour affiché : « Aujourd'hui » par défaut, autres jours via le calendrier du navigateur.
// Le bouton ouvre le calendrier avec showPicker() ; si le navigateur ne sait pas le faire,
// un champ de date visible apparaît à la place.
export function DayPicker({ day, today, label }: { day: string; today: string; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [showField, setShowField] = useState(false);

  function goTo(value: string) {
    if (!value) return;
    router.push(value === today ? pathname : `${pathname}?date=${value}`);
  }

  function openPicker() {
    const input = inputRef.current;
    if (!input) return;
    try {
      if (typeof input.showPicker !== "function") throw new Error("showPicker indisponible");
      input.showPicker();
    } catch {
      setShowField(true);
    }
  }

  if (showField) {
    return (
      <div className="flex items-center gap-2">
        <label htmlFor="day-field" className="text-sm font-semibold">
          Jour affiché
        </label>
        <Input
          id="day-field"
          type="date"
          value={day}
          max={today}
          autoFocus
          onChange={(event) => goTo(event.target.value)}
          className="h-11 w-auto bg-card px-3"
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        className="h-11 bg-card px-4 font-semibold"
        onClick={openPicker}
        aria-label={`${label} : choisir un autre jour`}
      >
        <CalendarDays aria-hidden="true" />
        {label}
      </Button>
      {/* Champ de date du navigateur, caché : il ne sert qu'à afficher son calendrier sous le bouton */}
      <input
        ref={inputRef}
        type="date"
        value={day}
        max={today}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => goTo(event.target.value)}
        className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
      />
    </div>
  );
}
