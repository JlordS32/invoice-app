import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Field, type FieldBaseProps } from "./field";

interface ValueProps extends FieldBaseProps {
  value: string;
  onChange: (value: string) => void;
}

type TextFieldProps = ValueProps & {
  mono?: boolean;
  input?: Omit<ComponentProps<"input">, "value" | "onChange" | "id">;
};

export function TextField({ value, onChange, mono, input, ...field }: TextFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <Input
          {...input}
          {...control}
          className={cn(mono && "font-mono")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

type TextAreaFieldProps = ValueProps & {
  textarea?: Omit<ComponentProps<"textarea">, "value" | "onChange" | "id">;
};

export function TextAreaField({ value, onChange, textarea, ...field }: TextAreaFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <Textarea
          {...textarea}
          {...control}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}
