import { cn } from "@/lib/utils";

interface SwatchGridProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

export function SwatchGrid({ value, options, onChange }: SwatchGridProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((color) => {
        const isActive = value === color;
        return (
          <button
            key={color}
            type="button"
            aria-label={color}
            aria-pressed={isActive}
            onClick={() => onChange(color)}
            style={{ background: color }}
            className={cn(
              "relative size-6 cursor-pointer rounded-[7px] border-2 border-transparent transition-transform hover:scale-110",
              isActive &&
                "after:absolute after:-inset-1 after:rounded-[9px] after:border-[1.5px] after:border-foreground",
            )}
          />
        );
      })}
    </div>
  );
}
