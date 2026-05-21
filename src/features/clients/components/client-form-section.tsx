import { cn } from "@/lib/utils";

interface ClientFormSectionProps {
  title: string;
  children: React.ReactNode;
}

export function ClientFormSection({ title, children }: ClientFormSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="font-mono text-[12px] font-semibold tracking-[0.12em] text-primary">
        {title}
      </h3>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function ClientFormGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{children}</div>;
}

interface ClientFormFieldProps {
  label: string;
  htmlFor: string;
  wide?: boolean;
  error?: string;
  children: React.ReactNode;
}

export function ClientFormField({
  label,
  htmlFor,
  wide,
  error,
  children,
}: ClientFormFieldProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("flex flex-col gap-1.5", wide && "sm:col-span-3")}
    >
      <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
      {children}
      {error ? (
        <span className="text-[12px] font-medium text-status-overdue-fg">{error}</span>
      ) : null}
    </label>
  );
}
