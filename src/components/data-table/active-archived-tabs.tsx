import { Archive } from "lucide-react";
import { cn } from "@/lib/utils";

export type ArchiveBucket = "active" | "archived";

interface ActiveArchivedTabsProps {
  value: ArchiveBucket;
  onChange: (next: ArchiveBucket) => void;
  activeCount: number;
  archivedCount: number;
}

export function ActiveArchivedTabs({
  value,
  onChange,
  activeCount,
  archivedCount,
}: ActiveArchivedTabsProps) {
  return (
    <div
      role="group"
      aria-label="Filter by archive state"
      className="inline-flex items-center gap-1 rounded-full self-start bg-surface-hover p-1"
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
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm pointer-coarse:min-h-11 font-medium transition-colors",
        isActive
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
      <span className="font-mono text-xs tabular-nums text-muted-foreground">
        {count}
      </span>
    </button>
  );
}
