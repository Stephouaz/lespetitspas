"use client";

import { Moon, Pill, Plus, Shapes, TriangleAlert, Utensils, X, type LucideIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";

import { addEvent, type AddEventState } from "@/app/staff/children/[id]/actions";
import { ChoiceGroup, FieldError } from "@/components/choice-group";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { noumeaNowTime } from "@/lib/dates";
import { NOTE_MAX } from "@/lib/event-input";
import {
  EVENT_TYPE_LABELS,
  INCIDENT_SEVERITY_CHOICES,
  INCIDENT_TYPES,
  MEAL_MOMENTS,
  MEAL_QUALITIES,
  NAP_QUALITIES,
  type EventType,
} from "@/lib/events";

const TYPES: { value: EventType; icon: LucideIcon; ready: boolean }[] = [
  { value: "repas", icon: Utensils, ready: true },
  { value: "sieste", icon: Moon, ready: true },
  { value: "activite", icon: Shapes, ready: true },
  { value: "medicament", icon: Pill, ready: true },
  { value: "incident", icon: TriangleAlert, ready: true },
];

const initialState: AddEventState = { ok: false };

// Fenêtre « Nouvel événement » de la fiche enfant (US-04, décision M4)
export function EventFormDialog({
  childId,
  childFirstName,
  isToday,
  medicationAuthorized,
}: {
  childId: string;
  childFirstName: string;
  isToday: boolean;
  medicationAuthorized: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [saved, setSaved] = useState(false);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (value) {
            setFormKey((k) => k + 1); // formulaire vide à chaque ouverture
            setSaved(false);
          }
        }}
      >
        <DialogTrigger asChild>
          <Button variant="action" className="h-11 px-5 text-base">
            <Plus aria-hidden="true" />
            Ajouter un événement
          </Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
          <EventForm
            key={formKey}
            childId={childId}
            childFirstName={childFirstName}
            isToday={isToday}
            medicationAuthorized={medicationAuthorized}
            onSaved={() => {
              setOpen(false);
              setSaved(true);
            }}
          />
        </DialogContent>
      </Dialog>
      {saved && (
        <p role="status" className="rounded-lg bg-secondary/35 px-3 py-2 text-sm font-semibold">
          Événement enregistré.
        </p>
      )}
    </>
  );
}

function EventForm({
  childId,
  childFirstName,
  isToday,
  medicationAuthorized,
  onSaved,
}: {
  childId: string;
  childFirstName: string;
  isToday: boolean;
  medicationAuthorized: boolean;
  onSaved: () => void;
}) {
  const [state, formAction, pending] = useActionState(addEvent, initialState);
  const [type, setType] = useState<EventType | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const errors = state.fieldErrors ?? {};
  const [consent, setConsent] = useState(false);
  const [nowTime] = useState(() => noumeaNowTime());
  // Blocage médicament, côté écran (US-05) : le serveur refait les mêmes vérifications
  const medicationBlocked = type === "medicament" && (!medicationAuthorized || !consent);

  useEffect(() => {
    if (state.ok && state.savedAt) {
      onSaved();
      if (!isToday) router.push(pathname); // l'événement est daté d'aujourd'hui
    }
  }, [state, onSaved, isToday, router, pathname]);

  return (
    <form
      noValidate
      // Envoi sans remise à zéro automatique du formulaire par React :
      // après un refus du serveur, tout ce qui a été saisi reste affiché
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      <input type="hidden" name="child_id" value={childId} />
      <DialogHeader className="flex-row items-start justify-between border-b p-6">
        <div className="flex flex-col gap-1">
          <DialogDescription className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Nouvel événement
          </DialogDescription>
          <DialogTitle className="font-heading text-2xl font-bold">Pour {childFirstName}</DialogTitle>
        </div>
        <DialogClose asChild>
          <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Fermer">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
      </DialogHeader>

      <div className="flex flex-col gap-6 p-6">
        <fieldset aria-describedby={errors.type ? "type-error" : undefined}>
          <legend className="sr-only">Type d&apos;événement</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {TYPES.map(({ value, icon: Icon, ready }) => (
              <label key={value} className={ready ? "cursor-pointer" : "cursor-not-allowed"}>
                <input
                  type="radio"
                  name="type"
                  value={value}
                  disabled={!ready}
                  checked={type === value}
                  onChange={() => setType(value)}
                  className="peer sr-only"
                />
                <span className="flex h-20 flex-col items-center justify-center gap-1.5 rounded-xl border bg-card text-sm peer-checked:border-foreground peer-checked:bg-primary/35 peer-checked:font-semibold peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-disabled:opacity-50">
                  <Icon className="size-5" aria-hidden="true" />
                  {EVENT_TYPE_LABELS[value]}
                  {!ready && <span className="text-xs">Bientôt</span>}
                </span>
              </label>
            ))}
          </div>
          {errors.type && <FieldError id="type-error">{errors.type}</FieldError>}
        </fieldset>

        {type === null && (
          <p className="text-muted-foreground">Choisissez le type d&apos;événement à enregistrer.</p>
        )}

        {type === "repas" && (
          <>
            <ChoiceGroup name="meal_moment" legend="Moment" options={MEAL_MOMENTS} error={errors.meal_moment} />
            <ChoiceGroup name="meal_quality" legend="Qualité" options={MEAL_QUALITIES} error={errors.meal_quality} />
          </>
        )}

        {type === "sieste" && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TimeField name="nap_start" label="Début" error={errors.nap_start} />
              <TimeField name="nap_end" label="Fin" error={errors.nap_end} />
            </div>
            <ChoiceGroup
              name="nap_quality"
              legend="Qualité"
              options={{ calme: "Calme", agitee: "Agitée", reveil_precoce: "Réveil précoce" } satisfies Record<keyof typeof NAP_QUALITIES, string>}
              error={errors.nap_quality}
            />
          </>
        )}

        {type === "incident" && (
          <>
            <ChoiceGroup name="incident_type" legend="Type" options={INCIDENT_TYPES} error={errors.incident_type} />
            <ChoiceGroup name="incident_severity" legend="Gravité" options={INCIDENT_SEVERITY_CHOICES} error={errors.incident_severity} />
          </>
        )}

        {type === "activite" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="activity_name">Nom de l&apos;activité</Label>
            <Input
              id="activity_name"
              name="activity_name"
              maxLength={100}
              placeholder="Ex. Éveil musical"
              aria-invalid={errors.activity_name ? true : undefined}
              aria-describedby={errors.activity_name ? "activity_name-error" : undefined}
              className="h-11 bg-card px-4"
            />
            {errors.activity_name && <FieldError id="activity_name-error">{errors.activity_name}</FieldError>}
          </div>
        )}

        {type === "medicament" && (
          <>
            <TextField name="medication_name" label="Nom du médicament" placeholder="Nom" error={errors.medication_name} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField name="medication_dose" label="Dose" placeholder="Ex. 2,5 ml" maxLength={50} error={errors.medication_dose} />
              <TimeField name="medication_time" label="Heure" defaultValue={nowTime} error={errors.medication_time} />
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
              <Checkbox
                id="parental_consent_confirmed"
                name="parental_consent_confirmed"
                checked={consent}
                disabled={!medicationAuthorized}
                onCheckedChange={(value) => setConsent(value === true)}
                aria-describedby="medication-help"
                className="size-5 border-foreground"
              />
              <Label htmlFor="parental_consent_confirmed" className="cursor-pointer">
                Autorisation parentale confirmée
              </Label>
            </div>
            {medicationBlocked && (
              <p id="medication-help" className="rounded-lg bg-primary/25 px-4 py-3 text-sm">
                {medicationAuthorized
                  ? "Confirmez l'autorisation parentale pour pouvoir enregistrer ce médicament."
                  : `${childFirstName} n'a pas d'autorisation parentale pour les médicaments : impossible d'enregistrer un médicament.`}
              </p>
            )}
          </>
        )}

        {type !== null && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note (facultatif)</Label>
            <Textarea
              id="note"
              name="note"
              maxLength={NOTE_MAX}
              rows={3}
              aria-invalid={errors.note ? true : undefined}
              aria-describedby={errors.note ? "note-error" : undefined}
              className="bg-card px-4 py-3"
            />
            {errors.note && <FieldError id="note-error">{errors.note}</FieldError>}
          </div>
        )}

        {state.error && (
          <p role="alert" className="rounded-lg border border-destructive bg-destructive/30 px-4 py-3 text-sm">
            {state.error}
          </p>
        )}
      </div>

      <DialogFooter className="border-t p-6">
        <DialogClose asChild>
          <Button type="button" variant="outline" className="h-11 px-5">
            Annuler
          </Button>
        </DialogClose>
        <Button type="submit" variant="action" className="h-11 px-5" disabled={pending || type === null || medicationBlocked}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Champ d'heure (heure de Nouméa), avec libellé visible et message d'erreur
function TimeField({ name, label, error, defaultValue }: { name: string; label: string; error?: string; defaultValue?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type="time"
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-11 bg-card px-4"
      />
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </div>
  );
}

// Champ de texte avec libellé visible et message d'erreur
function TextField({
  name,
  label,
  placeholder,
  error,
  maxLength = 100,
}: {
  name: string;
  label: string;
  placeholder?: string;
  error?: string;
  maxLength?: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-11 bg-card px-4"
      />
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </div>
  );
}
