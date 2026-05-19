import type { ReactNode } from "react";

interface EmptyStateProps {
  illustration?: ReactNode;
  eyebrow?: string;
  title: string;
  body?: string;
  action?: ReactNode;
}

export function EmptyState({ illustration, eyebrow, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-border bg-card px-6 py-20 text-center">
      {illustration}
      {eyebrow && (
        <div className="mt-6 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          {eyebrow}
        </div>
      )}
      <h2 className="mt-2 text-2xl font-medium tracking-tight">{title}</h2>
      {body && <p className="mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
