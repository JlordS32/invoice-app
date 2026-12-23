import { cn } from "@/lib/utils";

interface SwatchGridProps {
  label: string;
  value: string;
  options: { value: string; name: string }[];
  onChange: (value: string) => void;
}

const sameColour = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function SwatchGrid({ label, value, options, onChange }: SwatchGridProps) {
  const custom = !options.some((option) => sameColour(option.value, value));
  return (
    <div role="group" aria-label={label} className="grid max-w-[340px] grid-cols-7 items-center justify-items-center gap-1.5">
      {options.map((option) => {
        const isActive = sameColour(option.value, value);
        return (
          <button
            key={option.value}
            type="button"
            aria-label={option.name}
            title={option.name}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            style={{ background: option.value }}
            className={cn(
              "relative h-7 w-full cursor-pointer rounded-[7px] border border-border-strong transition-transform dark:border-ink-3 hover:scale-105 pointer-coarse:h-11",
              isActive &&
                "after:absolute after:-inset-1 after:rounded-[9px] after:border-[1.5px] after:border-foreground",
            )}
          />
        );
      })}
      <input
        type="color"
        aria-label="Your own colour"
        title="Your own colour"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-7 w-full cursor-pointer rounded-[7px] border border-border-strong bg-card dark:border-ink-3 p-0.5 pointer-coarse:h-11",
          custom && "outline-[1.5px] outline-offset-2 outline-foreground",
        )}
      />
    </div>
  );
}
