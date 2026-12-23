import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FieldBaseProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  wide?: boolean;
  required?: boolean;
  className?: string;
}

export interface ControlProps {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
  "aria-required": true | undefined;
}

interface FieldProps extends FieldBaseProps {
  children: (control: ControlProps) => ReactNode;
}

export function Field({ label, hint, error, wide, required, className, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", wide && "sm:col-span-2", className)}>
      <label
        htmlFor={id}
        className={cn(
          "font-mono text-[11px] tracking-wider text-muted-foreground uppercase",
          required && "after:ml-1 after:text-status-overdue-fg after:content-['*'/'']",
        )}
      >
        {label}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": note ? noteId : undefined,
        "aria-required": required || undefined,
      })}
      {note && (
        <div
          id={noteId}
          className={cn(
            "text-xs",
            error ? "font-medium text-status-overdue-fg" : "text-muted-foreground",
          )}
        >
          {note}
        </div>
      )}
    </div>
  );
}

export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>{children}</div>;
}
