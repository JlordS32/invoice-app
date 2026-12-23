import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function FormSection({ title, action, children }: SectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <h3 className="font-mono text-[12px] font-semibold tracking-[0.12em] text-primary uppercase">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}
