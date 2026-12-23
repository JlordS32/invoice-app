import { ChevronDown } from "lucide-react";
import { Field, type FieldBaseProps } from "./field";

interface SelectFieldProps<T extends string> extends FieldBaseProps {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function SelectField<T extends string>({
  value,
  options,
  onChange,
  disabled,
  ...field
}: SelectFieldProps<T>) {
  const known = options.some((option) => option.value === value);
  return (
    <Field {...field}>
      {(control) => (
        <div className="relative">
          <select
            {...control}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value as T)}
            className="h-9 w-full appearance-none rounded-lg border border-input bg-card pr-8 pl-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-surface-hover aria-invalid:border-destructive md:text-sm pointer-coarse:min-h-11"
          >
            {!known && <option value={value}>{value}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      )}
    </Field>
  );
}
