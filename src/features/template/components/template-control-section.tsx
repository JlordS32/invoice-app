import type { ReactNode } from "react";

interface TemplateControlSectionProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function TemplateControlSection({
  title,
  hint,
  children,
}: TemplateControlSectionProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-card-sm">
      <header className="mb-3">
        <h2 className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          {title}
        </h2>
        {hint && (
          <p className="mt-1 text-xs leading-snug text-muted-foreground">{hint}</p>
        )}
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

interface ControlRowProps {
  label: string;
  stack?: boolean;
  children: ReactNode;
}

export function ControlRow({ label, stack, children }: ControlRowProps) {
  if (stack) {
    return (
      <div className="flex flex-col gap-2">
        <RowLabel label={label} />
        <div className="min-w-0">{children}</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5 min-[420px]:grid min-[420px]:grid-cols-[82px_minmax(0,1fr)] min-[420px]:items-center min-[420px]:gap-2">
      <RowLabel label={label} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function RowLabel({ label }: { label: string }) {
  return (
    <span className="font-mono text-[10px] font-medium tracking-[0.1em] text-ink-3 uppercase">
      {label}
    </span>
  );
}
