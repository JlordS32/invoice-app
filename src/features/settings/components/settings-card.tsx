import type { ReactNode } from "react";

interface SettingsCardProps {
  title: string;
  hint?: ReactNode;
  children: ReactNode;
}

export function SettingsCard({ title, hint, children }: SettingsCardProps) {
  return (
    <section className="rounded-2xl border border-border bg-card shadow-card-sm">
      <header className="border-b border-hairline px-5 py-5 sm:px-6">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {hint && <div className="mt-1 text-sm text-muted-foreground">{hint}</div>}
      </header>
      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}
