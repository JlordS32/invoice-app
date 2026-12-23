import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Field, type FieldBaseProps } from "./field";

interface ParsedInputProps<T> extends FieldBaseProps {
  value: T;
  onChange: (value: T) => void;
  parse: (text: string) => T;
  print: (value: T) => string;
  inputMode?: "decimal" | "numeric" | "text";
  suffix?: string;
}

export function ParsedField<T>({
  value,
  onChange,
  parse,
  print,
  inputMode = "text",
  suffix,
  ...field
}: ParsedInputProps<T>) {
  const [text, setText] = useState(() => print(value));
  const shown = print(parse(text)) === print(value) ? text : print(value);
  return (
    <Field {...field}>
      {(control) => (
        <div className="relative">
          <Input
            {...control}
            inputMode={inputMode}
            className={cn("font-mono", suffix && "pr-14")}
            value={shown}
            onChange={(e) => {
              setText(e.target.value);
              onChange(parse(e.target.value));
            }}
          />
          {suffix && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
              {suffix}
            </span>
          )}
        </div>
      )}
    </Field>
  );
}

const parseNumber = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const printNumber = (value: number) => (Number.isNaN(value) ? "" : String(value));

type NumberFieldProps = Omit<ParsedInputProps<number>, "parse" | "print" | "inputMode"> & {
  whole?: boolean;
};

export function NumberField({ whole = false, ...props }: NumberFieldProps) {
  return (
    <ParsedField
      {...props}
      parse={parseNumber}
      print={printNumber}
      inputMode={whole ? "numeric" : "decimal"}
    />
  );
}
