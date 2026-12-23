import type { ReportMonths } from "@/features/reports";
import { cn } from "@/lib/utils";

const PERIODS: { months: ReportMonths; label: string }[] = [
  { months: 6, label: "6 months" },
  { months: 12, label: "12 months" },
];

interface PeriodPickerProps {
  value: ReportMonths;
  onChange: (months: ReportMonths) => void;
}

export function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  return (
    <div
      role="group"
      aria-label="Period"
      className="inline-flex gap-0.5 rounded-full border border-border bg-card p-[3px]"
    >
      {PERIODS.map(({ months, label }) => (
        <button
          key={months}
          type="button"
          aria-pressed={value === months}
          onClick={() => onChange(months)}
          className={cn(
            "h-8 cursor-pointer rounded-full px-4 text-[13px] font-medium transition-colors pointer-coarse:min-h-11",
            value === months
              ? "bg-primary text-white"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
