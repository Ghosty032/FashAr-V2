/** A set of chips. `multiple` makes them checkboxes; otherwise exactly one is chosen. */
export default function ChoiceChips({ legend, hint, name, options, selected, onToggle, multiple = false }: {
  legend: string;
  hint?: string;
  name: string;
  options: readonly (string | { value: string; label: string })[];
  selected: string | string[];
  onToggle: (value: string) => void;
  multiple?: boolean;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const { value, label } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <label key={value}
              className="cursor-pointer rounded-md border border-line bg-sheet px-3.5 py-2 text-sm font-medium transition-colors hover:border-muted has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink">
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={value}
                checked={multiple ? selected.includes(value) : selected === value}
                onChange={() => onToggle(value)}
                className="sr-only"
              />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
