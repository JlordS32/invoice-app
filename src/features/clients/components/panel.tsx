import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  children: ReactNode;
}

export function Panel({ title, children }: PanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <h2 className="border-b border-border px-5 py-4 text-base font-medium tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}
