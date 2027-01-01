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
      <legend className="font-bold">{legend}</legend>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-x-3.5 gap-y-3 pl-1">
        {options.map((option) => {
          const { value, label } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <label key={value}
              className="chip">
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
