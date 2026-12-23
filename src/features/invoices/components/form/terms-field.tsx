import { TextField } from "@/components/form";
import { cn } from "@/lib/utils";
import { TERM_PRESETS } from "../../constants/form";

interface TermsFieldProps {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const presetLabel = (days: number) => (days === 0 ? "On receipt" : `${days} days`);

export function TermsField({ value, error, onChange }: TermsFieldProps) {
  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <TextField
        label="Days to pay"
        required
        mono
        value={value}
        error={error}
        className="sm:max-w-[calc(50%-0.5rem)]"
        input={{ inputMode: "numeric", autoComplete: "off" }}
        onChange={onChange}
      />
      <div role="group" aria-label="Common payment terms" className="flex flex-wrap gap-1.5">
        {TERM_PRESETS.map((days) => (
          <button
            key={days}
            type="button"
            aria-pressed={value === String(days)}
            onClick={() => onChange(String(days))}
            className={cn(
              "h-7 cursor-pointer rounded-full border px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:min-h-11",
              value === String(days)
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border text-ink-2 hover:bg-surface-hover",
            )}
          >
            {presetLabel(days)}
          </button>
        ))}
      </div>
    </div>
  );
}
