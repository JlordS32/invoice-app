import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface FitTextProps {
  text: string;
  maxSize: number;
  className?: string;
}

const WIDEST_CHARACTER_EM = 0.62;
const FULL_WIDTH = 100;

const fitted = (text: string, maxSize: number): CSSProperties => ({
  fontSize: `min(${maxSize}px, ${(FULL_WIDTH / (Math.max(1, text.length) * WIDEST_CHARACTER_EM)).toFixed(2)}cqi)`,
});

export function FitText({ text, maxSize, className }: FitTextProps) {
  return (
    <span className="@container block w-full min-w-0">
      <span className={cn("block whitespace-nowrap", className)} style={fitted(text, maxSize)}>
        {text}
      </span>
    </span>
  );
}
