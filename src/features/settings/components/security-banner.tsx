import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

interface SecurityBannerProps {
  title: string;
  description: ReactNode;
}

export function SecurityBanner({ title, description }: SecurityBannerProps) {
  return (
    <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-border bg-status-paid-bg/40 p-4">
      <div className="grid size-9 place-items-center rounded-full bg-status-paid/20 text-status-paid-fg">
        <ShieldCheck className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
