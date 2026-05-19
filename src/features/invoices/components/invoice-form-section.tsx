import { cn } from "@/lib/utils";

interface InvoiceFormSectionProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function InvoiceFormSection({
  title,
  action,
  children,
  className,
}: InvoiceFormSectionProps) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-mono text-[12px] font-semibold tracking-[0.12em] text-primary">
          {title}
        </h3>
        {action ? <div>{action}</div> : null}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  wide?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  error,
  wide,
  children,
  className,
}: FormFieldProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "flex flex-col gap-1.5",
        wide && "sm:col-span-3",
        className,
      )}
    >
      <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
      {children}
      {error ? (
        <span className="text-[12px] font-medium text-status-overdue-fg">{error}</span>
      ) : null}
    </label>
  );
}

interface FormGridProps {
  children: React.ReactNode;
  className?: string;
}

export function FormGrid({ children, className }: FormGridProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-3", className)}>
      {children}
    </div>
  );
}
