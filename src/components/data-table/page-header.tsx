import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 sm:gap-6">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-[13px] text-muted-foreground">{eyebrow}</div>}
        <h1 tabIndex={-1} className="text-[30px] text-balance sm:text-[36px] font-medium leading-[1.05] tracking-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
