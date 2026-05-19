import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SettingsCardProps {
  title: string;
  hint?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SettingsCard({ title, hint, footer, children, className }: SettingsCardProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card shadow-card-sm",
        className,
      )}
    >
      <header className="border-b border-hairline px-6 py-5">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </header>
      <div className="flex flex-col gap-5 px-6 py-5">{children}</div>
      {footer && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-6 py-4">
          {footer}
        </footer>
      )}
    </section>
  );
}
