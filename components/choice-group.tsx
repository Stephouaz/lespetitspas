// Groupe de choix (boutons radio présentés comme des pastilles), accessible au clavier
export function ChoiceGroup({
  name,
  legend,
  options,
  error,
  defaultValue,
}: {
  name: string;
  legend: string;
  options: Record<string, string>;
  error?: string;
  defaultValue?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([value, label]) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={defaultValue === value}
              className="peer sr-only"
            />
            <span className="inline-flex h-11 items-center rounded-lg border bg-card px-4 text-sm peer-checked:border-foreground peer-checked:bg-primary/35 peer-checked:font-semibold peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
              {label}
            </span>
          </label>
        ))}
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  );
}

export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="rounded-md border border-destructive bg-destructive/25 px-3 py-1.5 text-sm">
      {children}
    </p>
  );
}
