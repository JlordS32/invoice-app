import { Archive } from "lucide-react";
import { cn } from "@/lib/utils";

export type ArchiveBucket = "active" | "archived";

interface ActiveArchivedTabsProps {
  value: ArchiveBucket;
  onChange: (next: ArchiveBucket) => void;
  activeCount: number;
  archivedCount: number;
}

const COUNT_PAD = 2;

const formatCount = (n: number) => n.toString().padStart(COUNT_PAD, "0");

export function ActiveArchivedTabs({
  value,
  onChange,
  activeCount,
  archivedCount,
}: ActiveArchivedTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter by archive state"
      className="inline-flex items-center gap-1 rounded-full bg-muted/40 p-1"
    >
      <TabPill
        isActive={value === "active"}
        onClick={() => onChange("active")}
        label="Active"
        count={activeCount}
      />
      <TabPill
        isActive={value === "archived"}
        onClick={() => onChange("archived")}
        label="Archived"
        count={archivedCount}
        icon={<Archive className="size-3.5" aria-hidden />}
      />
    </div>
  );
}

interface TabPillProps {
  isActive: boolean;
  onClick: () => void;
  label: string;
  count: number;
  icon?: React.ReactNode;
}

function TabPill({ isActive, onClick, label, count, icon }: TabPillProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className="font-mono text-xs tabular-nums text-muted-foreground">
        {formatCount(count)}
      </span>
    </button>
  );
}
