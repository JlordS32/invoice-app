import { CalendarDays, ChevronDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InsightsPageHeaderProps {
  onExport?: () => void;
}

export function InsightsPageHeader({ onExport }: InsightsPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
          ANALYTICS · LAST 6 MONTHS
        </div>
        <h1 className="mt-2 text-[36px] font-medium leading-[1.05] tracking-tight">Insights</h1>
        <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
          Revenue trends, client concentration, and collection performance at a glance.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="gap-2 rounded-full">
          <CalendarDays className="size-3.5" />
          Last 6 months
          <ChevronDown className="size-3.5" />
        </Button>
        <Button variant="ghost" onClick={onExport} className="gap-2 rounded-full">
          <Download className="size-4" />
          Export
        </Button>
      </div>
    </div>
  );
}
